export function evidenceLocation(file, files, apiBase, page) {
  if (!apiBase || !files?.includes(file)) return "";
  const url = new URL("../evidence/" + encodeURIComponent(file), apiBase);
  if (page) url.hash = "page=" + page;
  return url.href;
}

export function citationLocation(citation, files, apiBase) {
  const stored = evidenceLocation(citation.file, files, apiBase, citation.page);
  if (stored) return stored;
  if (!citation.url) return "";
  const url = new URL(citation.url);
  if (citation.page && url.pathname.toLowerCase().endsWith(".pdf")) {
    url.hash = "page=" + citation.page;
  }
  return url.href;
}

function withoutPage(url) {
  const parsed = new URL(url);
  parsed.hash = "";
  return parsed.href;
}

export function archiveLocations(entry, entries, files = [], apiBase) {
  const local = entry.path || evidenceLocation(entry.file, files, apiBase);
  const original = entries.find((candidate) =>
    candidate.original && !candidate.excerpt &&
    withoutPage(candidate.url) === withoutPage(entry.url),
  );
  const publisherPage = /^#page=(\d+)$/.exec(new URL(entry.url).hash)?.[1];
  const source = original && evidenceLocation(
    original.file, files, apiBase, entry.sourcePage ?? publisherPage,
  );
  return { local, source: source || "", publisher: entry.url };
}
