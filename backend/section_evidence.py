"""Look up a specifically identified question or section in the selected passages."""

import re
from dataclasses import dataclass

_NUMBERS = {
    word: str(i)
    for i, word in enumerate(
        [
            "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
            "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
            "eighteen", "nineteen", "twenty",
        ],
        1,
    )
}
_DURATION = (
    rf"(?:\d+|{'|'.join(_NUMBERS)})[\s‐‑–-]+"
    r"(?:hours?|days?|weeks?|months?|years?|jam|hari|minggu|bulan|tahun)"
)
_KIND = r"(?:question|pertanyaan|section|bagian)"
_TITLE = r'["“][^"”\n]{2,80}["”]'
_TARGET = re.compile(
    rf"\b(?P<duration>{_DURATION})\s+(?P<kind>{_KIND})\b"
    rf"|(?P<title>{_TITLE})\s+(?P<named>{_KIND})\b"
    rf"|\b(?P<label>{_KIND})\s+(?:(?:no\.?|nomor|number|#)\s*)?"
    rf"(?:(?P<period>{_DURATION})\b|(?P<name>{_TITLE})|(?P<number>\d+(?:\.\d+)*)\b)",
    re.IGNORECASE,
)


def _normalize(text):
    words = re.findall(r"\d+(?:\.\d+)+|\w+", text.casefold())
    return " ".join(_NUMBERS.get(word, word) for word in words)


@dataclass(frozen=True)
class SectionTarget:
    question: bool
    qualifier: re.Pattern

    def matches(self, row):
        body = row.get("body", "").strip()
        if self.question:
            # A heading about the same topic, even in the same passage as a
            # different numbered question, is not the requested question.
            return any(
                self.qualifier.search(_normalize(sentence))
                for line in body.splitlines()
                for sentence in line.split("?")[:-1]
            )
        title, _, content = body.partition("\n")
        location = row.get("location", "")
        return bool(
            (content.strip() and self.qualifier.search(_normalize(title)))
            or (body and body != location.strip() and self.qualifier.search(_normalize(location)))
        )


def section_target(query):
    """Restrict the guard to a single explicit number, duration or quoted title."""
    matches = list(_TARGET.finditer(query))
    if len(matches) != 1:
        return None
    match = matches[0]
    kind = match["kind"] or match["named"] or match["label"]
    question = kind.casefold() in {"question", "pertanyaan"}
    if number := match["number"]:
        prefix = r"question|pertanyaan" if question else r"section|bagian"
        pattern = rf"^(?:(?:{prefix})\s+(?:(?:no|nomor|number)\s+)?)?{re.escape(number)}\b(?!\.\d)"
    elif period := match["duration"] or match["period"]:
        count, unit = _normalize(period).split()
        pattern = rf"\b{count} {unit.rstrip('s')}s?\b"
    else:
        title = _normalize(match["title"] or match["name"])
        if not title:
            return None
        pattern = rf"\b{re.escape(title)}\b"
    return SectionTarget(question, re.compile(pattern))
