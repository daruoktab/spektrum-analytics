"""Exact, whole-column operations on native rows of uploaded tables."""

import re
from collections import defaultdict
from decimal import Decimal


def aggregate(question, blocks, names):
    match = re.fullmatch(
        r"(?:berapa(?:kah)?\s+|hitung(?:kan)?\s+)?(total|jumlah|rata[- ]rata|minimum|maksimum)\s+(?:pada\s+)?kolom\s+(.+?)[?!.]*",
        question.strip(),
        re.IGNORECASE,
    )
    if not match:
        return None
    op, label = match.groups()
    label = label.strip().strip("'\x22").casefold()
    tables = defaultdict(list)
    for block in blocks:
        grid = block.get("grid") or {}
        headers = [str(v).strip().casefold() for v in grid.get("header", [])]
        if headers.count(label) == 1:
            tables[block["doc"], grid["table"]].append((grid, headers.index(label)))
    evidence = []
    results = []
    for (doc, table), parts in tables.items():
        vals = []
        for grid, idx in parts:
            for row in grid["rows"]:
                cell = str(row[idx]).strip() if idx < len(row) else ""
                if not cell:
                    continue
                if not re.fullmatch(r"[-+]?\d+(?:\.\d+)?", cell):
                    return {
                        "text": "Kolom mengandung nilai nonnumerik atau format angka ambigu. Periksa satuan dan pemisah desimal pada sumber.",
                        "used": [],
                        "evidence": [],
                    }
                vals.append(Decimal(cell))
        if not vals:
            continue
        operation = op.casefold()
        value = (
            min(vals)
            if operation == "minimum"
            else max(vals)
            if operation == "maksimum"
            else sum(vals)
        )
        if operation.startswith("rata"):
            value /= len(vals)
        n = len(evidence) + 1
        formatted = format(value, "f")
        if "." in formatted:
            formatted = formatted.rstrip("0").rstrip(".")
        first = min(g["first"] for g, _ in parts)
        last = max(g["first"] + len(g["rows"]) - 1 for g, _ in parts)
        evidence.append(
            {
                "id": n,
                "doc": doc,
                "name": names[doc],
                "location": f"{table} · baris {first}–{last}",
                "method": "agregasi tabel",
                "body": f"{len(vals)} nilai numerik pada kolom {label}. {op.capitalize()} = {formatted}.",
            }
        )
        results.append(f"{names[doc]} · {table}: {formatted} [{n}]")
    return {
        "text": "\n".join(results)
        or "Kolom numerik tersebut belum ditemukan. Gunakan nama header persis seperti di tabel.",
        "used": list(range(1, len(evidence) + 1)),
        "evidence": evidence,
    }
