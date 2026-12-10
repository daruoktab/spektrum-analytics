// This value is PUBLIC. Accept only an HTTPS origin or its /api/ base,
// never credentials, a query, fragment or an arbitrary route.
export function publicApiBase(value) {
  const invalid = () => new Error("Gunakan origin HTTPS atau URL /api/ tanpa kode akses, query, atau fragmen.");
  if (typeof value !== "string" || !/^https:\/\/[^\s/@?#\\]+(?:\/api\/?|\/)?$/i.test(value)) throw invalid();
  let url;
  try { url = new URL(value); } catch { throw invalid(); }
  return new URL("/api/", url.origin);
}

export function apiBaseFor(config, pageUrl) {
  if (config.endpoint != null && config.endpoint !== "") return publicApiBase(config.endpoint);
  if (config.vpsEndpoint) return null; // No implicit local probe ahead of an explicit VPS.
  const page = new URL(pageUrl);
  if (config.staticOnly || page.hostname.endsWith(".github.io")) return null;
  return new URL("./api/", page);
}

// Trust roles come only from the public site config, never URL parameters,
// DNS suffixes, or a self-reported status. A bad primary must not hide a valid VPS.
export function apiCandidatesFor(config, pageUrl) {
  if (!config || typeof config !== "object" || Array.isArray(config)) return [];
  const candidates = [];
  try {
    const base = apiBaseFor(config, pageUrl);
    if (base) candidates.push({ base, role: config.endpoint ? "laptop" : "local" });
  } catch { /* invalid primary */ }
  if (config.vpsEndpoint) {
    try {
      const base = publicApiBase(config.vpsEndpoint);
      if (base.origin !== candidates[0]?.base.origin) candidates.push({ base, role: "vps" });
    } catch { /* invalid fallback */ }
  }
  return candidates;
}

// All browser requests to FastAPI, including the unauthenticated status probe.
export function fetchApi(url, options = {}) {
  const headers = new Headers(options.headers);
  if (/\.(?:ngrok-free\.(?:app|dev)|ngrok\.(?:app|io))$/i.test(new URL(url).hostname)) {
    headers.set("ngrok-skip-browser-warning", "1");
  }
  return fetch(url, { ...options, headers, redirect: "error", credentials: "omit", referrerPolicy: "no-referrer" });
}
