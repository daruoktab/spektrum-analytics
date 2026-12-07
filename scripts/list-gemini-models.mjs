// Lists model names without generating a response or printing credentials.
const key = process.env.GEMINI_API_KEY?.trim();
if (!key) {
  console.error("Isi GEMINI_API_KEY di .env lokal terlebih dahulu.");
  process.exitCode = 1;
} else {
  const url = new URL("https://generativelanguage.googleapis.com/v1beta/models");
  url.searchParams.set("pageSize", "100");
  do {
    const response = await fetch(url, {
      headers: { "x-goog-api-key": key },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw Error("Daftar model tidak tersedia (HTTP " + response.status + ").");
    const data = await response.json();
    for (const model of data.models ?? []) {
      if (model.supportedGenerationMethods?.includes("generateContent"))
        console.log(model.name.replace(/^models\//, ""));
    }
    if (!data.nextPageToken) break;
    url.searchParams.set("pageToken", data.nextPageToken);
  } while (true);
}
