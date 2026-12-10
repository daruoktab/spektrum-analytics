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
from .temporal_evidence import order_chart
from .gemini import provider_operation
from .passage_identity import MAX_PACKED_PASSAGES, passage_source_key
from .retrieval import ALIASES
from .structured_plot import MAX_POINTS, structured_chart
from .upload_tables import _cell_value, grid_coordinates, is_summary_row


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
    schemas = table_schemas(store, params)
    handled, chart = structured_chart(store, params, names, schemas, question, lang)
    if handled:
        return order_chart(chart, question, sort_calendar=False)
    tables = {
        f"T{i}": row
        for i, row in enumerate(schemas[:32], 1)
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
    # A direct two-column chart needs no model-selected filter when both axes
    # are named and the request explicitly asks for all observations.
    plan = None
    if len(tables) == 1 and re.search(r'\b(?:all|semua|seluruh)\b', question, re.I) and not re.search(r'\b(?:where|except|only|between|until|since|from \d|top|bottom|only if|hanya|kecuali|sejak|hingga|before|after|average|total|group|sum|rata|exclude|excluding|filtered|greater|less|over|under|first \d+|last \d+)\b|[<>=]|\b(?:19|20)\d\d\b',question,re.I):
        table_id, schema = next(iter(tables.items()))
        cols = schema['columns']
        # Bind the requested orientation, not column position.
        for x in cols if len(cols)==2 else []:
            y = next((c for c in cols if c != x), '')
            if y and re.search(r'(?<!\w)'+re.escape(y)+r'\s+(?:by|per|berdasarkan|terhadap)\s+'+re.escape(x)+r'(?!\w)',question,re.I):
                kinds = [kind for kind, pat in [('line',r'\b(?:line|garis)\b'),('bar',r'\b(?:bar|batang)\b')] if re.search(pat,question,re.I)]
                if len(kinds)==1: plan=PlotColumns(table_id=table_id,x=x,y=y,kind=kinds[0])
    if plan is None:
        plan = choose_plot(
            client_factory, question, previous, catalog, evidence, model=model, lang=lang
        )
    if plan is None or plan.table_id not in tables:
        return None
    return order_chart(_read_plot(store, params, names, tables[plan.table_id], plan), question)


def _read_plot(
    store, params, names, ref, plan, *, minimum_points=2, through_year=None, sources=None
):
    """Read points and their native coordinates from one consistent scoped query.

    Annual callers also collect the exact source passages for the returned points.
    Rows after a requested cutoff do not consume either the point or citation budget.
    """
    headers = ref["columns"]
    wanted = [plan.x, plan.y] + ([plan.filter_column] if plan.filter_column else [])
    if (
        ref["doc"] not in params["docs"]
        or ref["doc"] not in names
        or plan.x == plan.y
        or bool(plan.filter_column) != bool(plan.filter_value)
        or any(headers.count(h) != 1 for h in wanted)
    ):
        return None
    columns = "doc,location,body,ordinal,method,grid" if sources is not None else "ordinal,grid"
    blocks = store.query(
        f"SELECT {columns} FROM passage WHERE scope=$scope AND doc=$doc AND grid.table=$table ORDER BY ordinal",
        {"scope": params["scope"], "doc": ref["doc"], "table": ref["name"]},
    )
    x, y = headers.index(plan.x), headers.index(plan.y)
    filt = headers.index(plan.filter_column) if plan.filter_column else None
    points, labels = [], set()
    unit = None
    ordinals = {}
    first_later_year = None
    for block in blocks:
        grid = block["grid"]
        if grid["header"] != headers:
            return None
        for offset, row in enumerate(grid["rows"]):
            if is_summary_row(grid, offset, row, measure=y, label=x):
                continue
            if filt is not None and (
                filt >= len(row)
                or str(row[filt]).strip().casefold()
                != plan.filter_value.strip().casefold()
            ):
                continue
            kind = grid.get("cell_types", {}).get(f"{offset}:{y}")
            raw = str(row[y]).strip() if y < len(row) and row[y] is not None else ""
            if not raw and kind is None:
                continue
            label = str(row[x]).strip() if x < len(row) else ""
            parsed = _cell_value(raw, kind)
            if through_year is not None:
                if not re.fullmatch(r"[0-9]{4}", label):
                    return None
                if int(label) > through_year:
                    if parsed is not None and math.isfinite(float(parsed[0])):
                        first_later_year = min(label, first_later_year or label)
                    continue
            if not label or label in labels or parsed is None or len(points) >= MAX_POINTS:
                return None
            value, current_unit = parsed
            if (unit is not None and current_unit != unit) or not math.isfinite(
                float(value)
            ):
                return None
            unit = current_unit
            ordinal = block["ordinal"]
            if ordinal not in ordinals:
                if len(ordinals) >= MAX_PACKED_PASSAGES:
                    return None
                ordinals[ordinal] = None
                if sources is not None:
                    sources[ordinal] = {
                        field: block[field] for field in ("doc", "ordinal", "location", "method", "body")
                    }
            labels.add(label)
            coordinates = grid_coordinates(grid, offset, y)
            if coordinates is None:
                return None
            row_number, column, address = coordinates
            points.append({
                "label": label, "value": str(value), "row": row_number,
                "column": column, "cell": address,
                "ordinal": ordinal,
            })
    if len(points) < minimum_points:
        if first_later_year and not points and sources is not None:
            # Internal status for the existing before-first-year message, not a chart.
            return {"first_later_year": first_later_year, "points": []}
        return None
    return {
        "kind": plan.kind,
        "doc": ref["doc"],
        "file": names[ref["doc"]],
        "table": ref["name"],
        "ordinal": points[0]["ordinal"],
        "ordinals": list(ordinals),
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
    sources = {}
    chart = _read_plot(
        store, params, names, schema, plan, minimum_points=1,
        through_year=target_year, sources=sources,
    )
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
        if not points:
            return {
                "text": " ".join(intro + [prompts.annual_start_note(
                    names[schema["doc"]], chart["first_later_year"], lang
                )]),
                "used": [],
                "evidence": [],
            }
        if points[-1]["label"] != str(target_year):
            intro.append(
                prompts.annual_latest_before_note(target_year, points[-1]["label"], lang)
            )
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
    # Points are now in display order, not necessarily source-row order. Only
    # these windows may receive citation IDs, including non-extrema in the middle.
    chart["ordinals"] = list(dict.fromkeys(p["ordinal"] for p in points))
    chart["ordinal"] = chart["ordinals"][0]
    evidence = []
    for i, ordinal in enumerate(chart["ordinals"], 1):
        source = sources[ordinal]
        source.update(id=i, name=chart["file"], source_key=passage_source_key(source))
        evidence.append(source)
    for point in points:
        source = sources[point["ordinal"]]
        point.update(evidence_id=source["id"], source_key=source["source_key"])
    ids = [item["id"] for item in evidence]
    return {
        "text": text + " " + " ".join(f"[{i}]" for i in ids),
        "scope_note": scope_note,
        **({"chart": chart} if previous else {}),
        "used": ids,
        "evidence": evidence,
    }
