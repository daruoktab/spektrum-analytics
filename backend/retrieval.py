"""Lexical features and reciprocal rank fusion for bilingual PDF excerpts."""

import hashlib
import re
from collections import Counter
from math import log1p, sqrt
from typing import Any

DIMENSION = 192
ALIASES = {
    "pendapatan": "revenue",
    "pelanggan": "subscriber",
    "subscribers": "subscriber",
    "menara": "tower",
    "towers": "tower",
    "jaringan": "network",
    "networks": "network",
    "energi": "energy",
    "laba": "profit",
    "biaya": "cost",
    "aset": "assets",
    "keuntungan": "profit",
    "penghasilan": "revenue",
    "penjualan": "sales",
    "tenaga": "power",
    "surya": "solar",
    "keuangan": "financial",
    "ekuitas": "equity",
    "liabilitas": "liabilities",
    "utang": "debt",
    "rugi": "loss",
    "beban": "expense",
    "kas": "cash",
    "keterlambatan": "delay",
    "pembatalan": "cancellation",
    "kompensasi": "compensation",
    "klaim": "claims",
}


def canonical_terms(text):
    return [
        ALIASES.get(w, w) for w in re.findall(r"[a-z0-9]+", text.lower()) if len(w) > 2
    ]


def lexical_vector(text):
    """Signed feature hashing of bilingual terms on CPU."""
    tokens = canonical_terms(text)
    vector = [0.0] * DIMENSION
    for word, count in Counter(tokens).items():
        key = int.from_bytes(
            hashlib.blake2s(word.encode(), digest_size=4).digest(), "big"
        )
        vector[(key >> 1) % DIMENSION] += (1 if key & 1 else -1) * log1p(count)
    norm = sqrt(sum(x * x for x in vector)) or 1
    return [x / norm for x in vector]


def fuse(lexical, nearest, words):
    query_terms = set(canonical_terms(" ".join(words)))
    ranked: dict[int, dict[str, Any]] = {}
    for channel, candidates in (("bm25", lexical), ("vector", nearest)):
        for rank, row in enumerate(candidates, 1):
            ordinal = row["ordinal"]
            if ordinal not in ranked:
                matched = sorted(query_terms.intersection(canonical_terms(row["body"])))
                if channel == "vector" and not matched:
                    continue
                ranked[ordinal] = dict(row, retrieval={"matched": matched, "score": 0})
            evidence = ranked[ordinal]["retrieval"]
            evidence[channel] = rank
            evidence["score"] += 1 / (60 + rank)
    pages = {}
    for row in sorted(
        ranked.values(), key=lambda r: (-r["retrieval"]["score"], r["ordinal"])
    ):
        pages.setdefault((row["file"], row["page"]), row)
        if len(pages) == 4:
            break
    return list(pages.values())
