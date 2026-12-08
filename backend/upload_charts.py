"""An optional Gemini tool for plotting columns from a selected native table."""

import json
import math
import re
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import Literal

from google.genai import types
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from . import configure, prompts
from .gemini import provider_operation
from .retrieval import ALIASES
from .upload_tables import _SUMMARY_LABEL, _cell_value


class PlotColumns(BaseModel):
    model_config = ConfigDict(extra="forbid")
    table_id: str = Field(max_length=8)
    x: str = Field(min_length=1, max_length=300)
    y: str = Field(min_length=1, max_length=300)
    kind: Literal["bar", "line"]
    filter_column: str = Field(default="", max_length=300)
    filter_value: str = Field(default="", max_length=300)


def choose_plot(
    client_factory,
    question,
    previous,
    catalog,
    evidence,
    *,
    model=None,
    lang=prompts.DEFAULT_LANGUAGE,
):
    declaration = types.FunctionDeclaration(
        name="plot_table",
        description="Plot two existing columns of one selected table, optionally filtering by one exact category.",
        parameters_json_schema=PlotColumns.model_json_schema(),
    )
    payload = {
        "question": question,
        "previous_question": previous,
        "tables": catalog,
        "excerpts": [row["body"][:320] for row in evidence[:4]],
    }
    with provider_operation(), client_factory() as api:
        response = api.models.generate_content(
            model=model or configure.FAST_MODEL,
            contents=json.dumps(payload, ensure_ascii=False),
            config=types.GenerateContentConfig(
                system_instruction=prompts.plot_prompt(lang),
                tools=[types.Tool(function_declarations=[declaration])],
                automatic_function_calling=types.AutomaticFunctionCallingConfig(
                    disable=True
                ),
                max_output_tokens=512,
            ),
        )
    for call in response.function_calls or []:
        if call.name == "plot_table":
            try:
                return PlotColumns.model_validate(call.args)
            except ValidationError:
                return None
    return None


def table_schemas(store, params):
    return store.query(
        "SELECT doc,grid.table AS name,grid.header AS columns FROM passage "
        "WHERE scope=$scope AND doc IN $docs AND grid IS NOT NONE GROUP BY doc,grid.table,grid.header",
        params,
    )


def chart_for_question(
    store,
    params,
    names,
    question,
    previous,
    evidence,
    client_factory,
    *,
    model=None,
    lang=prompts.DEFAULT_LANGUAGE,
):
    tables = {
        f"T{i}": row
        for i, row in enumerate(table_schemas(store, params)[:32], 1)
        if len(row["columns"]) >= 2
    }
    if not tables:
        return None
    catalog = [
        {
            "table_id": key,
            "file": names[row["doc"]],
            "table": row["name"],
            "columns": row["columns"],
        }
        for key, row in tables.items()
    ]
    plan = choose_plot(
        client_factory, question, previous, catalog, evidence, model=model, lang=lang
    )
    if plan is None or plan.table_id not in tables:
        return None
    return _read_plot(store, params, names, tables[plan.table_id], plan)


def _read_plot(store, params, names, ref, plan, *, minimum_points=2):
    headers = ref["columns"]
    wanted = [plan.x, plan.y] + ([plan.filter_column] if plan.filter_column else [])
    if (
        plan.x == plan.y
        or bool(plan.filter_column) != bool(plan.filter_value)
        or any(headers.count(h) != 1 for h in wanted)
    ):
        return None
    blocks = store.query(
        "SELECT ordinal,grid FROM passage WHERE scope=$scope AND doc=$doc AND grid.table=$table ORDER BY ordinal",
        {"scope": params["scope"], "doc": ref["doc"], "table": ref["name"]},
    )
    x, y = headers.index(plan.x), headers.index(plan.y)
    filt = headers.index(plan.filter_column) if plan.filter_column else None
    points, labels = [], set()
    unit = None
    first_ordinal = None
    for block in blocks:
        grid = block["grid"]
        if grid["header"] != headers:
            return None
        for offset, row in enumerate(grid["rows"]):
            if offset in grid.get("summary_rows", []) or any(
                _SUMMARY_LABEL.match(str(v).strip())
                for i, v in enumerate(row)
                if i != y
            ):
                continue
            if filt is not None and (
                filt >= len(row)
                or str(row[filt]).strip().casefold()
                != plan.filter_value.strip().casefold()
            ):
                continue
            if y >= len(row) or not str(row[y]).strip():
                continue
            label = str(row[x]).strip() if x < len(row) else ""
            parsed = _cell_value(
                str(row[y]).strip(), grid.get("cell_types", {}).get(f"{offset}:{y}")
            )
            if not label or label in labels or parsed is None or len(points) >= 200:
                return None
            value, current_unit = parsed
            if (unit is not None and current_unit != unit) or not math.isfinite(
                float(value)
            ):
                return None
            unit = current_unit
            if first_ordinal is None:
                first_ordinal = block["ordinal"]
            labels.add(label)
            points.append(
                {"label": label, "value": str(value), "row": grid["first"] + offset}
            )
    if len(points) < minimum_points:
        return None
    return {
        "kind": plan.kind,
        "doc": ref["doc"],
        "file": names[ref["doc"]],
        "table": ref["name"],
        "ordinal": first_ordinal,
        "x": plan.x,
        "y": plan.y,
        "unit": unit,
        "points": points,
        "filter": f"{plan.filter_column} = {plan.filter_value}"
        if filt is not None
        else "",
    }


def _words(label):
    return [ALIASES.get(w, w) for w in re.findall(r"[^\W_]+", label.casefold())]


def jakarta_year():
    return datetime.now(timezone(timedelta(hours=7))).year


def year_column(label):
    return " ".join(_words(label)) in {
        "tahun",
        "tahun fiskal",
        "year",
        "fiscal year",
        "fy",
    }


def annual_trend(store, params, names, question, lang=prompts.DEFAULT_LANGUAGE):
    # Small, explicit offline command. Free-form intent belongs to the Decisions API.
    match = re.fullmatch(
        r"(?:(?:jelaskan|bagaimana|tampilkan|gambarkan)\s+)?tren\s+(.+?)\s+"
        r"(?:menurut tahun|per tahun|tahunan|dari tahun ke tahun)"
        r"(?:\s+(?:pada|di|dalam) tabel (?:ini|tersebut))?[.!?]?",
        question.strip(),
        re.IGNORECASE,
    )
    if not match:
        return None
    metric = _words(match[1])
    units = {"ribu", "juta", "miliar", "triliun", "rp", "idr", "usd", "persen"}
    choices = []

    for schema in table_schemas(store, params):
        for x in schema["columns"]:
            if not year_column(x):
                continue
            for y in schema["columns"]:
                words = _words(y)
                if (
                    metric
                    and y != x
                    and words[: len(metric)] == metric
                    and set(words[len(metric) :]) <= units
                ):
                    choices.append((schema, x, y))
    if len(choices) > 1:
        options = "; ".join(
            f"{names[s['doc']]} · {s['name']} · {y}" for s, _, y in choices
        )
        return {
            "text": prompts.annual_series_choices_text(options, lang),
            "used": [],
            "evidence": [],
        }
    if not choices:
        return None
    schema, x, y = choices[0]
    return annual_result(store, params, names, schema, x, y, None, False, lang=lang)


def annual_result(
    store,
    params,
    names,
    schema,
    x,
    y,
    target_year,
    related_metric,
    lang=prompts.DEFAULT_LANGUAGE,
):
    lang = prompts.normalize_language(lang)
    plan = PlotColumns(table_id="T1", x=x, y=y, kind="line")
    chart = _read_plot(store, params, names, schema, plan, minimum_points=1)
    if not chart or not all(
        re.fullmatch(r"[0-9]{4}", p["label"]) for p in chart["points"]
    ):
        return {
            "text": prompts.annual_uncomparable_text(y, names[schema["doc"]], lang),
            "used": [],
            "evidence": [],
        }
    points = chart["points"]
    points.sort(key=lambda p: p["label"])
    intro = []
    if related_metric:
        intro.append(prompts.annual_related_note(y, lang))
    if target_year is not None:
        if str(target_year) not in {p["label"] for p in points}:
            intro.append(prompts.annual_missing_year_note(target_year, lang))
        available = [p for p in points if int(p["label"]) <= target_year]
        if not available:
            return {
                "text": " ".join(
                    intro + [prompts.annual_start_note(chart["file"], points[0]["label"], lang)]
                ),
                "used": [],
                "evidence": [],
            }
        if available[-1]["label"] != str(target_year):
            intro.append(
                prompts.annual_latest_before_note(target_year, available[-1]["label"], lang)
            )
        points = chart["points"] = available
    scope_note = " ".join(intro)
    first, last = points[0], points[-1]
    previous = points[-2] if len(points) >= 2 else None
    peak = max(points, key=lambda p: Decimal(p["value"]))
    unit = {"percent": "%", "number": ""}.get(chart["unit"], " " + chart["unit"])
    intro.extend(
        prompts.annual_narrative_segments(
            y=y,
            unit=unit,
            first=first,
            last=last,
            previous=previous,
            peak=peak,
            point_count=len(points),
            lang=lang,
        )
    )
    text = " ".join(intro)
    sources = store.query(
        "SELECT doc,location,body,ordinal,method,grid.first AS start_row,array::len(grid.rows) AS row_count "
        "FROM passage WHERE scope=$scope AND doc=$doc AND grid.table=$table ORDER BY ordinal",
        {"scope": params["scope"], "doc": chart["doc"], "table": chart["table"]},
    )
    cited_rows = {p["row"] for p in (first, last, previous, peak) if p}
    evidence = []
    for source in sources:
        if any(
            source["start_row"] <= row < source["start_row"] + source["row_count"]
            for row in cited_rows
        ):
            evidence.append(source | {"id": len(evidence) + 1, "name": chart["file"]})
    ids = [item["id"] for item in evidence]
    return {
        "text": text + " " + " ".join(f"[{i}]" for i in ids),
        "scope_note": scope_note,
        **({"chart": chart} if previous else {}),
        "used": ids,
        "evidence": evidence,
    }
