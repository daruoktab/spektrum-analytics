"""Bounded evidence tools for the active chat's selected attachments."""

from contextlib import nullcontext
from dataclasses import dataclass, field
from typing import Literal

from pydantic import BaseModel, Field, model_validator

from .engine import ProviderInvalidResponse, ProviderUnavailable
from .upload_field_intent import rank_field_passages


class DocumentToolRequest(BaseModel):
    name: Literal[
        "list_parts", "search", "read_part", "nearby", "table_rows", "inspect_visual"
    ]
    reason: str = Field(default="", max_length=400)
    file: str = Field(default="", max_length=240)
    ordinal: int | None = Field(default=None, ge=0, le=10000)
    location: str = Field(default="", max_length=240)
    query: str = Field(default="", max_length=320)
    from_row: int | None = Field(default=None, ge=1, le=3000000)
    to_row: int | None = Field(default=None, ge=1, le=3000000)

    @model_validator(mode="before")
    @classmethod
    def _clamp_text_fields(cls, value):
        if not isinstance(value, dict):
            return value
        out = dict(value)
        for key, limit in (
            ("reason", 400),
            ("file", 240),
            ("location", 240),
            ("query", 320),
        ):
            raw = out.get(key)
            if raw is None:
                out[key] = ""
            elif isinstance(raw, str) and len(raw) > limit:
                out[key] = raw[:limit]
        for key, lower in (("ordinal", 0), ("from_row", 1), ("to_row", 1)):
            raw = out.get(key)
            if isinstance(raw, int) and not isinstance(raw, bool) and raw < lower:
                out[key] = None
        return out


@dataclass
class ToolResult:
    status: str
    data: dict = field(default_factory=dict)
    evidence: list = field(default_factory=list)


class DocumentTools:
    def __init__(self, store, scope, names, rows, rank, ocr, *, active=None):
        self.store = store
        self.scope = scope
        self.names = dict(names)
        self.files = {f"f{i}": doc for i, doc in enumerate(self.names, 1)}
        self.rows = {
            key: row for key, row in rows.items()
            if key[0] in self.names and row.get("doc", key[0]) == key[0]
        }
        self.rank = rank
        self.ocr = ocr
        self.active = active
        self.inspections = 0

    def list_files(self):
        return [
            {"file": alias, "name": self.names[doc]}
            for alias, doc in self.files.items()
        ]

    def run(self, request):
        doc = self.files.get(request.file)
        if request.file and doc is None:
            return ToolResult("out_of_scope")
        if doc is None and request.name != "search" and len(self.files) == 1:
            doc = next(iter(self.files.values()))
        if self.active and not self.active():
            return ToolResult("out_of_scope")
        if request.name == "list_parts":
            return self.list_parts(doc, request.ordinal)
        if request.name == "search":
            eligible = {
                key: row
                for key, row in self.rows.items()
                if doc is None or key[0] == doc
            }
            fields = rank_field_passages(eligible, request.query)
            ranked = list(fields) or self.rank(eligible, self.names, request.query)
            return (
                ToolResult("ok", evidence=ranked[:5])
                if ranked
                else ToolResult("no_matches")
            )
        if doc is None:
            return ToolResult("file_required")
        keys = [(key, row) for key, row in self.rows.items() if key[0] == doc]
        matches = self.part_keys(request, keys)
        if not matches:
            return ToolResult("not_found")
        if request.name == "read_part":
            return ToolResult(
                "ok", evidence=matches[:5], data={"more": len(matches) > 5}
            )
        if request.ordinal is None and request.name in {"inspect_visual", "table_rows"}:
            field = "visual" if request.name == "inspect_visual" else "tabular"
            matches = [key for key in matches if self.rows[key].get(field)]
            if not matches:
                return ToolResult("not_found")
            if len(matches) > 1:
                return ToolResult(
                    "part_choice_required",
                    {
                        "parts": [
                            {"ordinal": key[1], "location": self.rows[key]["location"]}
                            for key in matches[:8]
                        ]
                    },
                )
        key = matches[0]
        if request.name == "nearby":
            index = next(i for i, (candidate, _) in enumerate(keys) if candidate == key)
            return ToolResult(
                "ok", evidence=[k for k, _ in keys[max(0, index - 1) : index + 2]]
            )
        if request.name == "table_rows":
            return self.table_rows(key, request.from_row, request.to_row)
        return self.inspect_visual(key)

    def list_parts(self, doc, start):
        if doc is None:
            return ToolResult("ok", {"files": self.list_files()})
        entries = [
            {
                "ordinal": key[1],
                "location": row["location"],
                "method": row["method"],
                "native_table": row["tabular"],
                "embedded_image": bool(row.get("visual")),
            }
            for key, row in self.rows.items()
            if key[0] == doc and key[1] >= (start or 0)
        ]
        return ToolResult("ok", {"parts": entries[:24], "more": len(entries) > 24})

    @staticmethod
    def part_keys(request, keys):
        if request.ordinal is not None:
            return [key for key, _ in keys if key[1] == request.ordinal]
        loc = request.location.casefold().strip()
        if not loc:
            return []
        return [
            key
            for key, row in keys
            if row["location"].casefold() == loc
            or row["location"].casefold().startswith(loc + " · ")
        ]

    def query(self, sql, params):
        with self.store.lock if self.active else nullcontext():
            if self.active and not self.active():
                return None
            return self.store.query(sql, params)

    def row_field(self, key, field):
        # Field names are supplied only by the tool implementation.
        if key[0] not in self.names or field not in {"grid", "image_bytes"}:
            return None
        return self.query(
            f"SELECT VALUE {field} FROM ONLY type::record('passage',[$scope,$doc,$ordinal])",
            {"scope": self.scope, "doc": key[0], "ordinal": key[1]},
        )

    def table_rows(self, key, first, last):
        grid = self.row_field(key, "grid")
        if not grid:
            return ToolResult("native_table_unavailable")
        first = first or grid["first"]
        last = min(last or first + 7, first + 11)
        if last < first:
            return ToolResult("invalid_row_range")
        blocks = self.query(
            "SELECT ordinal,grid FROM passage WHERE scope=$scope AND doc=$doc "
            "AND grid.table=$table AND grid.header=$header AND grid.first <= $last "
            "AND grid.first + array::len(grid.rows) > $first ORDER BY ordinal LIMIT 8",
            {
                "scope": self.scope,
                "doc": key[0],
                "table": grid["table"],
                "header": grid["header"],
                "first": first,
                "last": last,
            },
        )
        citations, rows = [], []
        chars = 0
        truncated = False
        for block in blocks or ():
            if (key[0], block["ordinal"]) not in self.rows:
                continue
            part = block["grid"]
            for offset, values in enumerate(part["rows"]):
                number = part["first"] + offset
                if not first <= number <= last:
                    continue
                size = sum(len(str(value)) for value in values)
                if chars + size > 10000 and rows:
                    truncated = True
                    break
                chars += size
                citations.append((key[0], block["ordinal"]))
                rows.append(
                    {"row": number, "values": values, "ordinal": block["ordinal"]}
                )
            if truncated:
                break
        if not rows:
            return ToolResult("no_matches")
        return ToolResult(
            "ok",
            {
                "table": grid["table"],
                "header": grid["header"],
                "rows": rows,
                **({"truncated": True} if truncated else {}),
            },
            list(dict.fromkeys(citations)),
        )

    def inspect_visual(self, key):
        row = self.rows[key]
        visual = row.get("visual")
        if visual is None:
            return ToolResult("image_unavailable")
        transcript = [
            k
            for k, r in self.rows.items()
            if k[0] == key[0]
            and r.get("visual")
            and r["visual"]["source"] == visual["source"]
            and r["method"] == "OCR Gemini"
        ]
        if transcript:
            return ToolResult("ok", {"method": "stored_ocr"}, transcript[:3])
        if self.inspections:
            return ToolResult("ocr_limit")
        data = self.row_field((key[0], visual["source"]), "image_bytes")
        if not isinstance(data, bytes) or not data:
            return ToolResult("image_unavailable")
        self.inspections += 1
        try:
            text = self.ocr(data, visual["mime"]).strip()[:6000]
        except ProviderInvalidResponse:
            return ToolResult("ocr_unreadable")
        except ProviderUnavailable:
            return ToolResult("ocr_unavailable")
        if not text or text.casefold() in {"[tidak terbaca]", "[unreadable]"}:
            return ToolResult("ocr_unreadable")
        self.rows[key] = row | {"body": text, "method": "OCR Gemini"}
        return ToolResult("ok", {"method": "on_demand_ocr"}, [key])
