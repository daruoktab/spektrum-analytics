// The source number printed in an answer belongs to that turn, not to the
// position of a reference in the (bounded and prioritized) next request.
const MAX_HISTORY_REFERENCES = 10;

export function historyReferenceLimit(status) {
  const limit = status.historyReferenceLimit;
  return Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, MAX_HISTORY_REFERENCES) : 8;
}

export function boundedReferences(rows = [], used = []) {
  const cited = new Set(used), seen = new Map();
  for (const [i, row] of rows.entries()) {
    if (!row) continue;
    const id = row.evidence_id ?? row.id ?? i + 1;
    if (!Number.isSafeInteger(id) || id < 1 || id > 9999) continue;
    if (seen.has(id)) { seen.set(id, null); continue; }
    const { doc, ordinal, source_key } = row;
    seen.set(id, doc && Number.isInteger(ordinal) && ordinal >= 0
      ? { evidence_id: id, doc, ordinal, source_key } : null);
  }
  return [...seen.values()].filter(Boolean)
    .sort((a, b) => Number(cited.has(b.evidence_id)) - Number(cited.has(a.evidence_id)))
    .slice(0, MAX_HISTORY_REFERENCES);
}

// Migrate old sessionStorage, which kept ordinal-filtered references without
// IDs. The full citation list retained the displayed marker and 'dirujuk' flag.
export function restoredReferences(refs = [], citations = []) {
  if (refs.every(r => r?.evidence_id != null) || !citations.length) return boundedReferences(refs);
  const identity = r => JSON.stringify([r.doc, r.ordinal, r.source_key ?? null]);
  const saved = new Map(), used = [];
  for (const c of citations) {
    const match = /^\[(\d+)\]/.exec(c.title ?? '');
    if (!match || !Number.isInteger(c.ordinal)) continue;
    const id = Number(match[1]), key = identity(c);
    saved.set(key, saved.has(key) ? null : id);
    if (c.title.endsWith(' · dirujuk')) used.push(id);
  }
  const mapped = refs.map((r, i) => {
    if (!r || r.evidence_id != null) return r;
    // Without the title map a wholly legacy payload uses 1-based positions.
    const id = saved.size ? saved.get(identity(r)) : i + 1;
    return id ? { ...r, evidence_id: id } : null;
  });
  return boundedReferences(mapped, used);
}
