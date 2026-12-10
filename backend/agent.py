import json
import re

from .followup import resolve_issuer, resolve_reference, response
from .gemini import ProviderUnavailable
from .schema import Ask
from .tools import EvidenceTools, document_source, financial_answer

NUMBERS = re.compile(r"[+−-]?\d+(?:[.,]\d+)*(?:\s*%)?")


def evidence_numbers(text):
    return {
        re.sub(r"\s+", "", token).replace("−", "-") for token in NUMBERS.findall(text)
    }


def run(ask: Ask, agent, store, *, require_agent=False):
    plan, ref, referenced = resolve_reference(ask)
    if plan is None:
        plan = agent.decide(ask)
    routing = {"source": "previous_evidence"} if referenced else agent.routing
    query = ask.question.lower()
    result = {"text": "", "notes": [], "items": [], "citations": []}
    tools = EvidenceTools(store)
    previous_excel = ask.trail.excel
    clarification = None
    if not referenced:
        plan, clarification = resolve_issuer(plan, previous_excel, query, tools)
    same_scope = (
        previous_excel
        and previous_excel.metric == plan.metric
        and previous_excel.year == plan.year
        and (
            previous_excel.intent == "ranking"
            or plan.ticker in (previous_excel.ticker, previous_excel.peer)
        )
    )
    if plan.intent == "unknown":
        result["text"] = clarification or (
            "Pertanyaan belum dapat dipetakan. Sebutkan emiten, tahun dan metrik atau dokumen yang ingin ditelusuri."
        )
    elif plan.intent != "document":
        financial_answer(plan, tools.financial(plan), result)
    if plan.document_tool == "catalog":
        result["text"] = "Sumber yang diindeks untuk " + plan.ticker + "."
        rows, metrics = tools.catalog(plan.ticker)
        result["items"] = [
            [m["metric"], f"FY{m['first']}–{m['last']}"] for m in metrics
        ]
        for row in rows:
            result["citations"].append(
                {
                    "title": row["file"],
                    "file": row["file"],
                    "url": document_source(row["file"])["url"],
                    "body": f"{row['n']} halaman terindeks",
                }
            )
    elif plan.intent in {"document", "investigate"}:
        hits = tools.search(ask, plan, file=ref.file if ref else None)
        compare_docs = (
            plan.intent == "document"
            and plan.document_tool == "search"
            and plan.peer
            and plan.peer != plan.ticker
        )
        if compare_docs:
            other = plan.model_copy(update={"ticker": plan.peer, "peer": None})
            hits = hits[:2] + tools.search(ask, other)[:2]
        if plan.intent == "document":
            result["text"] = (
                "Bukti dari paparan "
                + (f"{plan.ticker} dan {plan.peer}" if compare_docs else plan.ticker)
                + "."
            )
        if not hits:
            result["notes"].append("Tidak ditemukan bukti teks yang sesuai.")
        else:
            evidence = [
                dict(id=i, ticker=document_source(row["file"])["ticker"], **row)
                for i, row in enumerate(hits, 1)
            ]
            for row in evidence:
                doc = document_source(row["file"])
                result["citations"].append(
                    {
                        "title": f"[{row['id']}] {row['file']} · terbit {row['publicationYear']} · hlm. {row['page']} · {row['extraction']}",
                        "url": doc["url"],
                        "file": row["file"],
                        "page": row["page"],
                        "body": row["body"],
                        "retrieval": row.get("retrieval"),
                    }
                )
            if compare_docs and len({row["ticker"] for row in evidence}) < 2:
                result["notes"].append(
                    "Kutipan yang cocok hanya tersedia untuk satu emiten. Bukti belum cukup untuk membandingkan keduanya."
                )
                return response(
                    plan, result, tools.trace, ask.trail, same_scope, routing
                )
            if ref:
                return response(
                    plan, result, tools.trace, ask.trail, same_scope, routing
                )
            fiscal_rows = []
            if (
                plan.intent == "document"
                and same_scope
                and re.search(r"\b(tadi|tersebut|itu|angkanya)\b", query)
                and previous_excel.intent in {"compare", "overview"}
            ):
                fiscal_rows = tools.financial(previous_excel)
                financial_answer(previous_excel, fiscal_rows, result)
            if agent.explain is None:
                result["notes"].append(
                    "Mode lokal. Buka sumber untuk membaca kutipan halaman."
                )
                return response(
                    plan, result, tools.trace, ask.trail, same_scope, routing
                )
            payload = json.dumps(
                {
                    "question": ask.question,
                    "previousQuestion": ask.previousQuestion,
                    "scope": plan.model_dump(),
                    "evidence": evidence,
                    "financial_items": result["items"],
                },
                ensure_ascii=False,
            )
            try:
                explanation = agent.explain(payload)
            except ProviderUnavailable:
                if require_agent:
                    raise
                result["notes"].append(
                    "Sintesis tidak tersedia. Hasil perhitungan dan kutipan sumber tetap tersedia."
                )
            else:
                ids = explanation.evidence_ids
                inline_ids = {
                    int(i) for i in re.findall(r"\[(\d+)\]", explanation.commentary)
                }
                prose = re.sub(r"\[\d+\]", "", explanation.commentary)
                if (
                    not ids
                    or any(i < 1 or i > len(hits) for i in ids)
                    or not inline_ids.issubset(ids)
                ):
                    result["notes"].append(
                        "Bukti belum cukup untuk mendukung penjelasan."
                    )
                elif any(
                    int(year) not in {evidence[i - 1]["publicationYear"] for i in ids}
                    for year in re.findall(
                        r"\b(?:paparan|presentasi)(?:\s+(?:publik|manajemen|terbitan|terbit|tahun|pada)){0,4}\s+(20\d\d)\b",
                        explanation.commentary,
                        re.IGNORECASE,
                    )
                ):
                    result["notes"].append(
                        "Tahun paparan dalam sintesis tidak cocok dengan sumber. Lihat tahun terbit pada kutipan."
                    )
                elif compare_docs and len({evidence[i - 1]["ticker"] for i in ids}) < 2:
                    result["notes"].append(
                        "Perbandingan memerlukan kutipan dari kedua emiten."
                    )
                elif (plan.intent == "investigate" or fiscal_rows) and re.search(
                    r"\d", re.sub(r"\b(?:20\d{2}|[45]G)\b", "", prose)
                ):
                    result["notes"].append(
                        "Periksa kutipan manajemen secara terpisah dari perubahan angka konsolidasian."
                    )
                elif (plan.intent == "document" and not fiscal_rows) and (
                    evidence_numbers(prose)
                    - {str(evidence[i - 1]["publicationYear"]) for i in ids}
                    - set().union(
                        *(evidence_numbers(evidence[i - 1]["body"]) for i in ids)
                    )
                ):
                    result["notes"].append(
                        "Angka dalam sintesis tidak ditemukan pada sumber yang dirujuk."
                    )
                else:
                    result["notes"].append(
                        explanation.commentary
                        + " "
                        + " ".join(f"[{i}]" for i in dict.fromkeys(ids))
                    )
    return response(plan, result, tools.trace, ask.trail, same_scope, routing)
