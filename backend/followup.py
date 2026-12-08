import re

from .schema import PageRef, Plan, Trail
from .tools import DOCUMENTS, SOURCES

ISSUER_MENTION = re.compile(
    r"\b(?:"
    + "|".join(SOURCES)
    + r"|telkom|telkomsel|mitratel|dayamitra|indosat|ioh|tower bersama|xlsmart|xl axiata)\b",
    re.IGNORECASE,
)


def resolve_reference(ask):
    trail = ask.trail
    ref = None
    query = ask.question.strip().lower().rstrip("?.!")
    source = re.fullmatch(
        r"(?:buka|lihat|tampilkan)\s+(?:sumber|kutipan)\s*\[?(\d{1,3})\]?(?: tadi)?",
        query,
    )
    replay = query in {
        "kembali ke excel tadi",
        "tampilkan angka tadi",
        "lihat angka excel tadi",
    }
    if source or replay:
        index = int(source[1]) - 1 if source else -1
        if 0 <= index < len(trail.pages):
            ref = trail.pages[index]
        plan = Plan(
            intent="unknown",
            ticker=ask.context.ticker,
            year=ask.context.year,
            metric=ask.context.metric,
        )
        if ref and DOCUMENTS.get(ref.file, {}).get("ticker") == ref.ticker:
            plan = Plan(
                intent="document",
                ticker=ref.ticker,
                year=plan.year,
                metric=plan.metric,
                document_tool="page",
                page=ref.page,
            )
        elif (
            replay
            and trail.excel
            and trail.excel.intent in {"overview", "compare", "ranking", "peer"}
        ):
            plan = trail.excel
    else:
        return None, None, False
    return plan, ref, True


def resolve_issuer(plan, previous_excel, query, tools):
    clarification = None
    if (
        plan.intent == "document"
        and previous_excel
        and previous_excel.intent in {"ranking", "peer"}
        and re.search(r"\b(tadi|tersebut|itu)\b", query)
        and not ISSUER_MENTION.search(query)
    ):
        highest = re.search(r"\b(tertinggi|terbesar|teratas)\b", query)
        lowest = re.search(r"\b(terendah|terkecil|terbawah)\b", query)
        rows = tools.financial(previous_excel) if bool(highest) != bool(lowest) else []
        candidates = []
        if rows:
            field = "delta" if previous_excel.ranking_basis == "change" else "value"
            extreme = (max if highest else min)(r[field] for r in rows)
            candidates = [r["ticker"] for r in rows if r[field] == extreme]
        if len(candidates) == 1:
            plan = plan.model_copy(
                update={
                    "ticker": candidates[0],
                    "peer": None,
                    "metric": previous_excel.metric,
                    "year": previous_excel.year,
                }
            )
        else:
            clarification = "Hasil Excel tadi mencakup beberapa emiten. Paparan emiten mana yang ingin kamu buka?"
            plan = Plan(
                intent="unknown", ticker=plan.ticker, year=plan.year, metric=plan.metric
            )
    return plan, clarification


def response(plan, result, trace, trail, same_scope, routing):
    previous_excel = trail.excel
    next_trail = Trail(excel=previous_excel if same_scope else None)
    if plan.intent == "unknown":
        next_trail = trail
    elif plan.intent != "document":
        next_trail.excel = (
            plan
            if plan.intent != "investigate"
            else plan.model_copy(update={"intent": "compare"})
        )
    for citation in result["citations"]:
        if "page" in citation:
            next_trail.pages.append(
                PageRef(
                    ticker=DOCUMENTS[citation["file"]]["ticker"],
                    file=citation["file"],
                    page=citation["page"],
                )
            )
    return {
        "plan": plan.model_dump(exclude_none=True),
        "result": result,
        "trace": trace,
        "trail": next_trail.model_dump(exclude_none=True),
        "routing": routing,
    }
