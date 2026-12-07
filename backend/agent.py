import json
import re

from .schema import Ask
from .tools import DOCUMENTS, EvidenceTools, financial_answer


def run(ask: Ask, agent, path):
    plan = agent.decide(ask)
    result = {"text": "", "notes": [], "items": [], "citations": []}
    tools = EvidenceTools(path)
    try:
        if plan.intent == "unknown":
            result["text"] = (
                "Pertanyaan belum dapat dipetakan. Sebutkan emiten, tahun dan metrik atau dokumen yang ingin ditelusuri."
            )
        elif plan.intent != "document":
            financial_answer(plan, tools.financial(plan), result)
        if plan.document_tool == "catalog":
            result["text"] = "Sumber yang diindeks untuk " + plan.ticker + "."
            rows = tools.select(
                "SELECT file, COUNT(DISTINCT page) AS n FROM pages WHERE ticker=? GROUP BY file",
                [plan.ticker],
            )
            metrics = tools.select(
                "SELECT metric,MIN(year) AS first,MAX(year) AS last FROM facts WHERE ticker=? GROUP BY metric ORDER BY metric",
                [plan.ticker],
            )
            result["items"] = [
                [m["metric"], f"FY{m['first']}–{m['last']}"] for m in metrics
            ]
            for row in rows:
                result["citations"].append(
                    {
                        "title": row["file"],
                        "file": row["file"],
                        "url": DOCUMENTS[row["file"]]["url"],
                        "body": f"{row['n']} halaman terindeks",
                    }
                )
        elif plan.intent in {"document", "investigate"}:
            hits = tools.search(ask, plan)
            if plan.intent == "document":
                result["text"] = "Bukti dari paparan " + plan.ticker + "."
            if not hits:
                result["notes"].append("Tidak ditemukan bukti teks yang sesuai.")
            else:
                evidence = [dict(id=i, **row) for i, row in enumerate(hits, 1)]
                for row in evidence:
                    doc = DOCUMENTS[row["file"]]
                    result["citations"].append(
                        {
                            "title": f"[{row['id']}] {row['file']} · hlm. {row['page']} · {row['extraction']}",
                            "url": doc["url"],
                            "file": row["file"],
                            "page": row["page"],
                            "body": row["body"],
                        }
                    )
                payload = json.dumps(
                    {
                        "question": ask.question,
                        "previousQuestion": ask.previousQuestion,
                        "scope": plan.model_dump(),
                        "evidence": evidence,
                    },
                    ensure_ascii=False,
                )
                try:
                    explanation = agent.explain(payload)
                except Exception:  # noqa: BLE001 -- optional provider stage; preserve verified evidence on failure.
                    result["notes"].append(
                        "Sintesis tidak tersedia. Hasil perhitungan dan kutipan sumber tetap tersedia."
                    )
                else:
                    ids = explanation.evidence_ids
                    quantitative = re.search(
                        r"\d",
                        re.sub(
                            r"\[\d+\]|\b(?:20\d{2}|[45]G)\b", "", explanation.commentary
                        ),
                    )
                    if not ids or any(i < 1 or i > len(hits) for i in ids):
                        result["notes"].append(
                            "Bukti belum cukup untuk mendukung penjelasan."
                        )
                    elif plan.intent == "investigate" and quantitative:
                        result["notes"].append(
                            "Periksa kutipan manajemen secara terpisah dari perubahan angka konsolidasian."
                        )
                    else:
                        result["notes"].append(
                            explanation.commentary
                            + " "
                            + " ".join(f"[{i}]" for i in dict.fromkeys(ids))
                        )
        return {
            "plan": plan.model_dump(exclude_none=True),
            "result": result,
            "trace": tools.trace,
        }
    finally:
        tools.connection.close()
