import { describeComponents, downloadBlob, fileCategory } from "./lib/workspace-files.js";
import { hasInlineImage, locatePassage, markdownDocument, sheetDocument } from "./lib/document-reader.js";
const $ = (id) => document.getElementById(id);
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
const key = "spektrum-chat-v1";
const draftKey = key + "-drafts";
const preparingMessage = "Memeriksa mode unggahan. Coba lagi setelah mode ditampilkan.";
function fresh() {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
  return {
    token,
    title: "Percakapan baru",
    docs: [],
    turns: [],
    cloud: null,
    previousUpload: "",
  };
}
let chats, active;
try {
  ({ chats, active } = JSON.parse(sessionStorage.getItem(key)));
} catch {}
if (!chats?.[active]) {
  chats = [fresh()];
  active = 0;
}
const current = () => chats[active];
let drafts = new Map();
try {
  drafts = new Map(JSON.parse(sessionStorage.getItem(draftKey)));
} catch {}
function rememberDraft(chat, value) {
  if (value) drafts.set(chat.token, value);
  else drafts.delete(chat.token);
  try {
    sessionStorage.setItem(draftKey, JSON.stringify([...drafts]));
  } catch {}
}
const askFailures = new Map();
let base, status = {}, busy = false, checkingService = true;
const interruptedChats = new Set();
let connection, sourceOpener, invalidCode = false;
function isInterrupted(chat = current()) {
  return Boolean(chat && interruptedChats.has(chat.token));
}
function canQueryLive() {
  return Boolean(base && status.indexed && (!status.requiresCode || (!invalidCode && $("code").value.trim())));
}
function supportsUploads() {
  return Boolean(base && status.indexed && status.uploads !== false);
}
function cloudEnabled(chat = current()) {
  return Boolean(supportsUploads() && status.model && !isInterrupted(chat) && chat.cloud !== false);
}
function canAsk() {
  return !checkingService && supportsUploads() && status.model && current().cloud !== false && canQueryLive();
}
function syncSend() {
  const hasQuestion = Boolean($("question").value.trim());
  const interrupted = isInterrupted();
  $("send").disabled = busy || !canAsk() || !hasQuestion || interrupted;
  $("retry-ask").disabled = busy || !hasQuestion;
}
function requestAccessCode() {
  openChat();
  panel(true, true, "sources");
  setStatus(invalidCode ? "" : "Masukkan kode akses di panel Sumber, lalu coba lagi.");
  $("code").focus();
}
function unavailableUpload() {
  if (activeView === "berkas") $("collection-status").textContent = "Layanan unggahan belum terhubung.";
  if (!$("sources").hidden && rightPane === "sources") $("source-status").textContent = "Layanan unggahan belum terhubung.";
  if ($("connection").parentElement.hidden) {
    setStatus("Layanan unggahan belum terhubung. Coba lagi setelah koneksi tersedia.");
  } else {
    $("retry-connection").focus({ preventScroll: true });
  }
}
function preparingUpload() {
  if (activeView === "berkas") $("collection-status").textContent = preparingMessage;
  setStatus(preparingMessage);
}
function persist() {
  try {
    sessionStorage.setItem(key, JSON.stringify({ chats, active }));
  } catch {
    setStatus("Riwayat terlalu besar untuk disimpan di tab ini.");
  }
}
function syncRightPaneTabs() {
  const isDoc = rightPane === "document" && !$("tab-document").hidden && !narrowLayout.matches;
  if (!isDoc && rightPane === "document") rightPane = "sources";
  $("sources").dataset.pane = isDoc ? "document" : "sources";
  $("sources-title").textContent = isDoc ? "Pratinjau dokumen" : "Sumber percakapan";
  $("tab-sources").setAttribute("aria-selected", String(!isDoc));
  $("tab-document").setAttribute("aria-selected", String(isDoc));
  $("sources-view").hidden = isDoc;
  $("document-host").hidden = !isDoc;
  $("sources-toggle").setAttribute("aria-expanded", String(!$("sources").hidden && !isDoc));
  $("compose-sources").setAttribute("aria-expanded", String(!$("sources").hidden && !isDoc));
}
function setRightPane(mode) {
  if (mode === "document" && $("tab-document").hidden) mode = "sources";
  rightPane = mode === "document" ? "document" : "sources";
  syncRightPaneTabs();
}
function syncSidebar() {
  if (narrowLayout.matches) {
    sidebarOverlay = false;
    chatShell.classList.remove("sidebar-collapsed", "sidebar-overlay");
    $("sidebar").classList.remove("overlay-open");
    $("sidebar-toggle").setAttribute("aria-expanded", "false");
    return;
  }
  if (!compactDesktop.matches || $("sources").hidden) sidebarOverlay = false;
  chatShell.classList.toggle("sidebar-collapsed", sidebarCollapsed);
  chatShell.classList.toggle("sidebar-overlay", sidebarOverlay);
  $("sidebar").classList.toggle("overlay-open", sidebarOverlay);
  $("nav-backdrop").hidden = !sidebarOverlay;
  const expanded = !sidebarCollapsed || sidebarOverlay;
  $("sidebar-toggle").setAttribute("aria-expanded", String(expanded));
  $("sidebar-toggle").setAttribute("aria-label", expanded ? "Sembunyikan menu ruang kerja" : "Tampilkan menu ruang kerja");
  syncDrawers();
}
function panel(open, focus = false, targetPane = null) {
  if (open && $("sources").hidden) sourceOpener = document.activeElement === document.body ? null : document.activeElement;
  if (open && targetPane) rightPane = targetPane;
  $("sources").hidden = !open;
  $("sources-backdrop").hidden = !open || !narrowLayout.matches;
  if (open && !narrowLayout.matches && compactDesktop.matches && !sidebarCollapsed) {
    sidebarCollapsed = true;
    sidebarOverlay = false;
  }
  syncRightPaneTabs();
  syncSidebar();
  if (!focus) return;
  if (open) {
    if (rightPane === "document" && !$("document-host").hidden) $("preview-body").focus({ preventScroll: true });
    else $("close").focus({ preventScroll: true });
  } else {
    const opener = sourceOpener?.getClientRects().length && !sourceOpener.matches(":disabled") ? sourceOpener : $("sources-toggle");
    opener.focus({ preventScroll: true });
    sourceOpener = null;
  }
}
function showThreads(open, focus = false) {
  $("sidebar").classList.toggle("open", open);
  $("nav-backdrop").hidden = !open && !sidebarOverlay;
  $("nav-toggle").setAttribute("aria-expanded", String(open));
  syncDrawers();
  if (focus) $(open ? "nav-close" : "nav-toggle").focus({ preventScroll: true });
}

function showConnection() {
  const available = supportsUploads();
  const optedOut = current().cloud === false;
  const interrupted = isInterrupted();
  const usingGoogle = cloudEnabled();
  const failure = askFailures.get(current().token);
  let uploadMessage = "Gemini siap menganalisis dokumen.";
  if (checkingService) uploadMessage = "Memeriksa layanan unggahan…";
  else if (!available) uploadMessage = "Layanan unggahan belum terhubung.";
  else if (invalidCode) uploadMessage = "Kode akses tidak valid. Masukkan kode yang benar.";
  else if (!canQueryLive()) uploadMessage = "Masukkan kode akses untuk menganalisis dokumen.";
  else if (optedOut) uploadMessage = "Gemini dinonaktifkan untuk percakapan ini. Berkas tetap dapat diunggah dan dibuka.";
  else if (!status.model) uploadMessage = "Gemini tidak tersedia. Berkas tetap dapat diunggah dan dibuka.";
  else if (interrupted) uploadMessage = "Permintaan sebelumnya terhenti. Klik Coba kirim lagi atau ubah pertanyaan.";
  $("connection").textContent = uploadMessage;
  $("connection").parentElement.hidden = usingGoogle;
  $("enable-gemini").hidden = checkingService || !available || !status.model || !optedOut || !canQueryLive();
  $("access-settings").hidden = checkingService || !available || canQueryLive();
  $("retry-ask").hidden = !canAsk() || !isInterrupted();
  $("ask-status").textContent = failure ?? "";
  $("enable-gemini-help").hidden = $("enable-gemini").hidden;
  $("cloud-help").hidden = !usingGoogle;
  $("cloud-notice").hidden = !usingGoogle;
  $("collection-mode").hidden = !usingGoogle;
  for (const [control, notice] of Object.entries(cloudDescriptions)) {
    if (usingGoogle) $(control).setAttribute("aria-describedby", notice);
    else $(control).removeAttribute("aria-describedby");
  }
  $("retry-connection").hidden = checkingService || (available && status.model);
  for (const id of ["source-retry", "collection-retry"]) $(id).hidden = checkingService || available;
  $("source-availability").textContent = uploadMessage;
  $("source-availability").hidden = available && canQueryLive();
  $("code").setAttribute("aria-invalid", String(invalidCode));
  syncSend();
  if (checkingService) return;
  if ($("status").textContent === preparingMessage) setStatus("");
  if ($("collection-status").textContent === preparingMessage) $("collection-status").textContent = "";
}

function drawAttachments() {
  const chat = current();
  const total = chat.docs.length;
  const selected = chat.docs.filter((doc) => doc.selected).length;
  $("count").textContent = selected;
  $("count").setAttribute("aria-label", selected + " dari " + total + " berkas dipilih");
  $("compose-sources").hidden = !total;
  $("compose-source-label").textContent = selected === total
    ? total + " sumber"
    : selected + " dari " + total + " dipilih";
  $("document-start").hidden = !selected || chat.turns.some(turn => turn.role === "user");
  $("table-prompt").hidden = !chat.docs.some(file => file.selected && fileCategory(file.name) === "Tabel");
  $("compare-prompt").hidden = selected < 2;
}

function truncateTitle(text, max = 65) {
  const clean = (text ?? "").trim().replace(/\s+/g, " ");
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max);
  const boundary = slice.lastIndexOf(" ");
  return (boundary > Math.floor(max * 0.5) ? slice.slice(0, boundary) : slice) + "…";
}

function chatTitle(chat) {
  const hasFilenameTitle = chat.docs.some(file => file.name.slice(0, 65) === chat.title || truncateTitle(file.name, 65) === chat.title);
  if (!hasFilenameTitle) return chat.title;
  const firstQuestion = chat.turns.find(turn => turn.role === "user")?.text;
  return truncateTitle(firstQuestion, 65) || "Percakapan dokumen";
}

const mountedCharts = new Set();
const mountedVisuals = new Set();
const visualCache = new Map();

async function fetchVisualBlob(doc, ordinal, sourceKey, signal, chatToken = current().token) {
  const cacheKey = `${chatToken}:${doc}:${ordinal}:${sourceKey ?? ""}`;
  if (visualCache.has(cacheKey)) return visualCache.get(cacheKey);
  if (!base) throw Error("Layanan visual tidak terhubung.");
  const headers = { "X-Chat-Token": chatToken, "Content-Type": "application/json" };
  if ($("code").value.trim()) headers.Authorization = "Bearer " + $("code").value.trim();
  const res = await fetch(new URL("uploads/visual", base), {
    method: "POST",
    headers,
    body: JSON.stringify({ doc, ordinal, source_key: sourceKey }),
    signal,
  });
  if (!res.ok) throw Object.assign(Error("Visual tidak tersedia"), { status: res.status });
  const blob = await res.blob();
  if (visualCache.size >= 80) visualCache.delete(visualCache.keys().next().value);
  visualCache.set(cacheKey, blob);
  return blob;
}

function draw() {
  for (const chart of mountedCharts) chart.destroy();
  mountedCharts.clear();
  for (const visual of mountedVisuals) visual.dispose();
  mountedVisuals.clear();
  const chat = current();
  const title = chatTitle(chat);
  $("heading").textContent = title;
  $("heading").title = title;
  $("welcome").hidden = chat.docs.length > 0 || chat.turns.some(turn => turn.role === "user");
  $("library-empty").hidden = chat.docs.length > 0;
  drawAttachments();
  drawCollection();
  showConnection();
  drawThreads();
  $("library").replaceChildren(
    ...chat.docs.map((d) => {
      const label = node("label");
      const check = node("input");
      check.type = "checkbox";
      check.checked = d.selected;
      check.disabled = busy;
      check.setAttribute("aria-label", d.name);
      check.onchange = () => {
        d.selected = check.checked;
        if (check.checked) setStatus("");
        persist();
        drawAttachments();
      };
      const name = node("span", null, "source-name");
      const filename = node("span", null, "source-filename");
      filename.title = d.name;
      if (d.name.length > 30) {
        filename.append(node("span", d.name.slice(0, -12), "source-filename-prefix"), node("span", d.name.slice(-12)));
      } else {
        filename.textContent = d.name;
      }
      name.append(filename);
      name.append(node("small", describeComponents(d.components) || d.chunks + " bagian siap dibaca"));
      label.append(check, name);
      const row = node("div", null, "source-row");
      row.append(label, documentButton(d, "Buka", "text-link source-open"));
      return row;
    }),
  );
  $("messages").replaceChildren(...chat.turns.map(render));
  $("scroll").scrollTop = chat.turns.length ? $("scroll").scrollHeight : 0;
}

function drawThreads() {
  $("threads").replaceChildren(
    ...chats.map((c, i) => {
      const title = chatTitle(c);
      const b = node(
        "button",
        title,
        "thread" + (i === active && activeView === "percakapan" ? " active" : ""),
      );
      b.type = "button";
      b.disabled = busy;
      b.title = title;
      if (i === active && activeView === "percakapan") b.setAttribute("aria-current", "true");
      b.onclick = () => switchChat(i);
      const remove = node("button", null, "thread-delete");
      remove.type = "button";
      remove.disabled = busy;
      remove.title = "Hapus percakapan";
      remove.setAttribute("aria-label", "Hapus percakapan " + (i + 1) + " · " + title);
      remove.innerHTML = '<svg aria-hidden="true"><use href="#icon-trash"></use></svg>';
      remove.onclick = () => deleteChat(c);
      const row = node("div", null, "thread-row");
      row.append(b, remove);
      return row;
    }),
  );
}
function details(title) {
  const d = node("details");
  d.append(node("summary", title));
  return d;
}
function documentButton(file, text, className, target = {}) {
  const button = node("button", text, className);
  button.type = "button";
  button.title = file.name;
  const label = text === file.name || text === "Buka" ? "Buka " + file.name : text + " · " + file.name;
  button.setAttribute("aria-label", label + (target.location ? " · " + target.location : ""));
  button.dataset.openDocument = file.doc;
  button.dataset.openPart = String(target.ordinal ?? target.row ?? target.location ?? target.title ?? "");
  button.onclick = () => openDocument(file, target, button);
  return button;
}

function isMarkdown(name) {
  return /\.md$/i.test(name ?? "");
}

function hasMarkdown(name, passage) {
  return isMarkdown(name) || passage.format === "markdown" ||
    /^(?:Markdown|OCR Gemini|grafik|gambar)\b/i.test(passage.method ?? "") ||
    / · (?:Markdown|OCR Gemini|grafik|gambar)(?: · dirujuk)?$/i.test(passage.title ?? "") ||
    /^#{1,6}\s|!\[[^\]\n]*\]\(/m.test(passage.body ?? "");
}
function documentText(text) {
  const content = node("div", null, "document-text"),
    lines = text.split(/\r?\n/);
  const cells = (line) =>
    line
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((s) => s.trim().replaceAll("&#124;", "|"));
  let prose = [];
  function flush() {
    if (prose.length) content.append(node("p", prose.join("\n"), "answer-text"));
    prose = [];
  }
  for (let i = 0; i < lines.length; i++) {
    if (
      lines[i].includes("|") &&
      lines[i + 1]?.includes("|") &&
      cells(lines[i + 1]).every((s) => /^:?-{3,}:?$/.test(s))
    ) {
      flush();
      const wrap = node("div", null, "table-wrap"),
        table = node("table"),
        header = node("tr");
      for (const c of cells(lines[i])) header.append(node("th", c));
      table.append(header);
      i++;
      while (lines[i + 1]?.includes("|")) {
        const row = node("tr");
        for (const c of cells(lines[++i])) row.append(node("td", c));
        table.append(row);
      }
      wrap.append(table);
      content.append(wrap);
    } else prose.push(lines[i]);
  }
  flush();
  return content;
}

function citationName(citation) {
  return citation.name ?? current().docs.find(file => file.doc === citation.doc)?.name ?? citation.title;
}
function chartFigure(plot) {
  const figure = node("figure", null, "upload-chart");
  const title = plot.y + " menurut " + plot.x;
  figure.append(node("figcaption", title));
  const frame = node("div", null, "chart-frame");
  const canvas = node("canvas");
  canvas.setAttribute("aria-label", title);
  canvas.setAttribute("role", "img");
  frame.append(canvas);
  figure.append(frame);
  const file = { doc: plot.doc, name: plot.file };
  const source = documentButton(file, "Buka sumber grafik · " + plot.table, "text-link", {
    ordinal: plot.ordinal, table: plot.table, row: plot.points[0]?.row,
  });
  figure.append(source);
  if (plot.filter) figure.append(node("p", plot.filter));
  const data = details("Lihat " + plot.points.length + " nilai dan baris sumber");
  const wrap = node("div", null, "table-wrap");
  const table = node("table");
  const header = table.createTHead().insertRow();
  for (const label of [plot.x, plot.y + (plot.unit === "number" ? "" : " (" + plot.unit + ")"), "Baris"]) {
    const column = node("th", label);
    column.scope = "col";
    header.append(column);
  }
  const body = table.createTBody();
  for (const p of plot.points) {
    const row = body.insertRow();
    for (const value of [p.label, p.value]) row.insertCell().textContent = value;
    row.insertCell().append(documentButton(file, String(p.row), "text-link", {
      location: plot.table + " · baris " + p.row, table: plot.table, row: p.row,
    }));
  }
  wrap.append(table);
  data.append(wrap);
  figure.append(data);
  import("./vendor/upload-chart.js").then(({ renderChart }) => {
    if (canvas.isConnected) mountedCharts.add(renderChart(canvas, plot));
  }).catch(() => {
    frame.replaceChildren(node("p", "Grafik tidak dapat ditampilkan. Nilai sumber tersedia pada tabel."));
    data.open = true;
  });
  return figure;
}

const actionNames = {
  id: {
    search: "Cari kutipan", summarize: "Ringkas dokumen", compare_documents: "Bandingkan dokumen",
    investigate: "Telusuri penyebab", annual: "Hitung perubahan tahunan",
    annual_investigate: "Hitung perubahan tahunan dan telusuri penyebabnya", plot: "Buat grafik dari tabel",
    sum: "Hitung total", average: "Hitung rata-rata", minimum: "Cari nilai minimum", maximum: "Cari nilai maksimum",
    reopen: "Buka kembali rujukan", catalog: "Daftar sumber", clarify: "Perjelas pertanyaan",
    greet: "Salam", help: "Panduan ruang dokumen", write: "Jelaskan atau olah teks dokumen",
    outside_documents: "Arahkan ke ruang lingkup dokumen",
  },
  en: {
    search: "Search excerpts", summarize: "Summarize documents", compare_documents: "Compare documents",
    investigate: "Investigate causes", annual: "Compute annual change",
    annual_investigate: "Compute annual change and investigate causes", plot: "Plot table chart",
    sum: "Compute sum", average: "Compute average", minimum: "Find minimum", maximum: "Find maximum",
    reopen: "Reopen citation", catalog: "List sources", clarify: "Clarify question",
    greet: "Greeting", help: "Workspace guide", write: "Explain or rewrite excerpt",
    outside_documents: "Redirect to document scope",
  },
};
const toolNames = {
  id: {
    list_parts: "Daftar bagian berkas", search: "Cari bagian terkait", read_part: "Baca bagian berkas",
    nearby: "Baca bagian sekitar", table_rows: "Baca baris tabel", inspect_visual: "Periksa gambar",
    review_evidence: "Periksa kecukupan bukti",
  },
  en: {
    list_parts: "List file parts", search: "Search relevant parts", read_part: "Read file part",
    nearby: "Read nearby parts", table_rows: "Read table rows", inspect_visual: "Inspect image",
    review_evidence: "Verify evidence",
  },
};
const toolStatuses = {
  id: {
    no_matches: "Tidak ada kecocokan", out_of_scope: "Berkas di luar sumber terpilih",
    file_required: "Berkas perlu dipilih", not_found: "Bagian tidak ditemukan",
    part_choice_required: "Bagian perlu dipilih", native_table_unavailable: "Struktur tabel tidak tersedia",
    invalid_row_range: "Rentang baris tidak valid", image_unavailable: "Gambar tidak tersedia",
    ocr_limit: "Batas pembacaan gambar tercapai", ocr_unavailable: "Pembacaan teks gambar tidak tersedia",
    ocr_unreadable: "Teks gambar belum terbaca",
  },
  en: {
    no_matches: "No matches found", out_of_scope: "File outside selected sources",
    file_required: "File selection required", not_found: "Section not found",
    part_choice_required: "Section choice required", native_table_unavailable: "Native table unavailable",
    invalid_row_range: "Invalid row range", image_unavailable: "Image unavailable",
    ocr_limit: "Image inspection limit reached", ocr_unavailable: "Image OCR unavailable",
    ocr_unreadable: "Image text unreadable",
  },
};

function operationDetails(trace, chart) {
  const lang = trace.language === "en" ? "en" : "id";
  const view = details(lang === "en" ? "How this answer was prepared" : "Cara jawaban disusun");
  const selection = [trace.table ?? chart?.table, trace.column, chart?.x, chart?.y].filter(Boolean);
  if (trace.action || trace.language) {
    view.append(
      node(
        "p",
        [
          actionNames[lang][trace.action] ?? trace.action,
          trace.language?.toUpperCase(),
        ]
          .filter(Boolean)
          .join(" · "),
      ),
    );
  }
  if (selection.length) {
    const prefix = lang === "en" ? "Selected table and columns · " : "Tabel dan kolom terpilih · ";
    view.append(node("p", prefix + [...new Set(selection)].join(" · ")));
  }
  if (trace.tools?.length) {
    const steps = node("ol");
    for (const step of trace.tools) {
      const item = node("li");
      item.append(node("strong", toolNames[lang][step.tool] ?? step.tool));
      const result = toolStatuses[lang][step.status];
      for (const text of [
        step.reason,
        result,
        ...new Set(step.sources?.map(source => sheetName(source.location, lang))),
      ].filter(Boolean)) {
        item.append(node("p", text));
      }
      steps.append(item);
    }
    view.append(steps);
  }
  const technical = details(lang === "en" ? "Technical details" : "Detail teknis");
  technical.append(node("pre", JSON.stringify(trace, null, 2)));
  view.append(technical);
  return view;
}

function render(turn) {
  if (turn.upload || turn.receipts?.length) {
    const count = turn.upload?.ready ?? turn.receipts.length;
    const total = turn.upload?.total ?? Number(/^\d+ dari (\d+) berkas/.exec(turn.text)?.[1] ?? count);
    const text = (count === total ? count : count + " dari " + total) + " berkas siap ditelusuri";
    const card = node("article", null, "upload-event");
    const icon = node("span", null, "upload-event-icon");
    icon.innerHTML = '<svg aria-hidden="true"><use href="#icon-file"></use></svg>';
    const link = node("a", "Lihat berkas", "upload-event-link");
    link.href = "#berkas";
    card.append(icon, node("strong", text), link);
    return card;
  }
  const block = node("article", null, "turn " + turn.role);
  if (turn.role === "user") {
    block.textContent = turn.text;
    return block;
  }
  const lang = turn.trace?.language === "en" ? "en" : "id";
  const chatToken = current().token;
  const formatCitationTitle = (title) => {
    const clean = title
      .replace(/ · (?:Markdown|OCR Gemini|tabel|teks|gambar|grafik)(?= ·|$)/gi, "")
      .replace(/ · dirujuk$/i, "")
      .replace(/ · (?:Sheet )+/gi, lang === "en" ? " · Sheet " : " · Lembar ");
    if (lang !== "en") return clean;
    return clean
      .replace(/\bHalaman\s+/g, "Page ")
      .replace(/\bbaris\s+/g, "rows ")
      .replace(/\bsel\s+/g, "cells ")
      .replace(/\bbagian\s+/g, "part ");
  };
  const evidence = turn.citations ?? [];
  const citations = new Map();
  for (const citation of evidence) {
    const number = /^\[(\d+)\]/.exec(citation.title)?.[1];
    if (number && citation.doc) citations.set(number, citation);
  }
  const answer = markdownDocument(turn.text, {
    preserveLines: true,
    tableLabel: lang === "en" ? "Table in answer" : "Tabel dalam jawaban",
    citation(number, marker) {
      const source = citations.get(number);
      if (source) return documentButton({ doc: source.doc, name: citationName(source) }, marker, "inline-citation", source);
    },
  });
  answer.classList.add("chat-markdown");
  const header = node("div", null, "answer-header");
  const meta = node("div", null, "answer-meta");
  meta.append(node("div", "Spektrum", "answer-label"));
  if (turn.trace?.language) meta.append(node("span", turn.trace.language.toUpperCase(), "lang-pill"));
  const copyBtn = node("button", null, "copy-answer-btn");
  copyBtn.type = "button";
  copyBtn.title = lang === "en" ? "Copy answer" : "Salin jawaban";
  const setCopyLabel = (copied) => {
    copyBtn.classList.toggle("copied", copied);
    copyBtn.innerHTML = `<svg aria-hidden="true"><use href="#${copied ? "icon-check" : "icon-copy"}"></use></svg><span>${
      copied ? (lang === "en" ? "Copied" : "Tersalin") : (lang === "en" ? "Copy" : "Salin")
    }</span>`;
  };
  setCopyLabel(false);
  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText(turn.text);
      setCopyLabel(true);
      setTimeout(() => {
        if (copyBtn.isConnected) setCopyLabel(false);
      }, 1800);
    } catch {}
  };
  header.append(meta, copyBtn);
  block.append(header, answer);
  if (turn.items?.length) {
    const wrap = node("div", null, "table-wrap");
    const table = node("table");
    for (const row of turn.items) {
      const tr = node("tr");
      row.forEach((v) => tr.append(node("td", v)));
      table.append(tr);
    }
    wrap.append(table);
    block.append(wrap);
  }
  if (turn.chart) block.append(chartFigure(turn.chart));
  const legacySearch = ["Kutipan yang sesuai ditemukan di bawah.", "Pencarian lokal menemukan kutipan terkait. Buka sumber di bawah untuk membaca isinya."].includes(turn.text);
  const localSearch = turn.localSearch || legacySearch;
  for (const note of turn.notes ?? []) block.append(node("p", note));
  const evidenceGroup = evidence.length >= 3 && !localSearch
    ? details(lang === "en" ? `View ${evidence.length} supporting sources` : `Lihat ${evidence.length} bukti pendukung`)
    : null;
  if (evidenceGroup) {
    evidenceGroup.className = "answer-evidence";
    block.append(evidenceGroup);
  }
  const sources = evidenceGroup ?? block;
  for (const c of evidence) {
    const d = details(formatCitationTitle(c.title));
    if (c.doc) {
      const name = citationName(c);
      const pendingVisuals = [];
      const content = hasMarkdown(name, c)
        ? markdownDocument(c.body, {
          image(alt, dest) {
            if (c.visual && Number.isInteger(c.ordinal) && (!c.metadata?.asset || c.metadata.asset === dest)) {
              const placeholder = node("figure", null, "chat-inline-visual");
              placeholder.append(node("figcaption", alt || c.visual.label || "Gambar sumber"));
              pendingVisuals.push({ placeholder, alt });
              return placeholder;
            }
            return documentButton(
              { doc: c.doc, name },
              (alt || (lang === "en" ? "Open figure" : "Lihat gambar")) + (lang === "en" ? " · Open document" : " · Buka dokumen"),
              "chat-inline-visual-link",
              c,
            );
          },
        })
        : documentText(c.body);
      if (pendingVisuals.length) {
        d.addEventListener("toggle", () => {
          if (!d.open || d.dataset.visualsLoaded) return;
          d.dataset.visualsLoaded = "1";
          for (const { placeholder, alt } of pendingVisuals) {
            if (!placeholder.isConnected) continue;
            const picture = previewPicture(
              {
                mime: c.visual.mime,
                label: alt || c.visual.label || "Gambar sumber",
                alt: alt || c.visual.label || "Gambar",
              },
              signal => fetchVisualBlob(c.doc, c.ordinal, c.source_key, signal, chatToken),
            );
            picture.figure.className = "chat-inline-visual";
            placeholder.replaceWith(picture.figure);
            mountedVisuals.add(picture);
          }
        });
      }
      d.append(content);
      const card = node("section", null, "citation-card");
      card.append(d, documentButton({ doc: c.doc, name }, lang === "en" ? "Open section" : "Buka bagian", "text-link", c));
      sources.append(card);
    } else {
      d.append(documentText(c.body));
      if (c.url) {
        const link = node("a", lang === "en" ? "Open source" : "Buka sumber");
        link.href = c.url;
        link.target = "_blank";
        link.rel = "noreferrer";
        d.append(link);
      }
      sources.append(d);
    }
  }
  if (turn.trace) block.append(operationDetails(turn.trace, turn.chart));
  return block;
}
function setStatus(note) {
  $("status").textContent = note;
  $("source-status").textContent = note;
}
function locked(flag, note = "") {
  busy = flag;
  setStatus(note);
  for (const id of [
    "new",
    "attach",
    "welcome-attach",
    "question",
    "collection-attach",
    "enable-gemini",
    "delete",
    "files",
    "code",
    "panel-attach",
  ])
    $(id).disabled = flag;
  syncSend();
  $("composer").setAttribute("aria-busy", String(flag));
  for (const control of document.querySelectorAll("#library input, #threads button")) control.disabled = flag;
}
async function api(path, body, extra = {}, binary = false, signal) {
  const headers = { "X-Chat-Token": current().token, ...extra };
  if ($("code").value.trim()) headers.Authorization = "Bearer " + $("code").value.trim();
  if (!(body instanceof File)) headers["Content-Type"] = "application/json";
  let res;
  try {
    res = await fetch(new URL(path, base), {
      method: "POST",
      headers,
      body: body instanceof File ? body : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    base = undefined;
    showConnection();
    throw Error("Koneksi ke layanan unggahan terputus. Periksa koneksi, lalu coba lagi.");
  }
  if (binary && res.ok) return res.blob();
  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok)
    throw Object.assign(Error(
      typeof data.detail === "string"
        ? data.detail
        : "Permintaan gagal (" + res.status + ").",
    ), { status: res.status });
  return data;
}
function rejectAccessCode(error) {
  if (!status.requiresCode || error.status !== 401) return false;
  invalidCode = true;
  showConnection();
  return true;
}
async function upload(files) {
  const chat = current();
  if (busy || !files.length) return;
  if (checkingService) return preparingUpload();
  if (!supportsUploads()) {
    unavailableUpload();
    return;
  }
  if (!canQueryLive()) return requestAccessCode();
  const opener = document.activeElement;
  const view = activeView;
  ++libraryRevision;
  locked(true);
  const failures = [];
  let succeeded = 0;
  let rejected = false;
  for (const [index, f] of files.entries()) {
    const name = f.name;
    try {
      setStatus("Memproses berkas " + (index + 1) + " dari " + files.length + "…");
      if (activeView === "berkas") $("collection-status").textContent = $("status").textContent;
      if (f.size > 8 * 1024 * 1024) throw Error("Ukuran berkas melebihi 8 MiB.");
      const d = await api("uploads", f, {
        "Content-Type": "application/octet-stream",
        "X-Filename": encodeURIComponent(f.name),
        "X-Use-Google": cloudEnabled(chat) ? "1" : "0",
      });
      const previous = chat.docs.find((x) => x.doc === d.doc);
      const attachment = { ...d, selected: true };
      if (previous) Object.assign(previous, attachment);
      else chat.docs.push(attachment);
      if (chat.title === "Percakapan baru") chat.title = "Percakapan dokumen";
      succeeded++;
      persist();
      draw();
    } catch (e) {
      failures.push(name + " — " + e.message);
      rejected = rejectAccessCode(e) || rejected;
    }
  }
  const summary = succeeded + " dari " + files.length + " berkas siap ditelusuri.";
  if (succeeded) chat.turns.push({ upload: { ready: succeeded, total: files.length } });
  persist();
  locked(false);
  draw();
  const feedback = [summary, ...failures].join(" ");
  if (failures.length) setStatus(feedback);
  if (activeView === "berkas") $("collection-status").textContent = feedback;
  if (activeDrawer() === $("sources")) $("source-status").textContent = feedback;
  if (rejected && activeView === "percakapan") requestAccessCode();
  else if (activeView === view && document.activeElement === document.body) {
    if (opener !== document.body && opener?.getClientRects().length) opener.focus();
    else if (activeDrawer() === $("sources")) $("panel-attach").focus();
  }
  return { succeeded, failures };
}
function setThinking(active, text = "Menelusuri dokumen…", question = "") {
  const container = $("pending-turn");
  const userBubble = $("pending-user");
  container.hidden = !active;
  $("thinking-text").textContent = text;
  if (active) {
    $("document-start").hidden = true;
    $("welcome").hidden = true;
    userBubble.textContent = question;
    userBubble.hidden = !question;
    $("scroll").scrollTop = $("scroll").scrollHeight;
  } else {
    userBubble.textContent = "";
    userBubble.hidden = true;
    const chat = current();
    $("welcome").hidden = chat.docs.length > 0 || chat.turns.some(turn => turn.role === "user");
  }
}
async function submit(q, { retryingProvider = false } = {}) {
  const c = current();
  if (busy || !q.trim() || !canAsk() || (isInterrupted(c) && !retryingProvider)) return;
  const docs = c.docs.filter((d) => d.selected).map((d) => d.doc);
  const previous = c.turns.findLast(turn => Array.isArray(turn.sourceDocs));
  const sameSources = previous?.sourceDocs.length === docs.length && previous.sourceDocs.every(doc => docs.includes(doc));
  const sharePrevious = sameSources && previous.sourceGoogle;
  askFailures.delete(c.token);
  showConnection();
  locked(true);
  setThinking(true, "Menelusuri dokumen…", q);
  try {
    const res = await api("uploads/ask", {
      question: q,
      previous: sharePrevious ? c.previousUpload : "",
      previous_answer: sharePrevious ? previous.text?.slice(0, 2800) : undefined,
      documents: docs,
      cloud: true,
      references: sameSources ? c.references ?? [] : [],
    });
    const uploaded = res.evidence.map((e) => {
      return {
        title: `[${e.id}] ${e.name} · ${e.location} · ${e.method}` +
          (res.used.includes(e.id) ? " · dirujuk" : ""),
        body: e.body,
        doc: e.doc,
        name: e.name,
        location: e.location,
        ordinal: e.ordinal,
        source_key: e.source_key,
        method: e.method,
        format: e.format,
        visual: e.visual,
        metadata: e.metadata,
      };
    });
    if (!c.turns.some(turn => turn.role === "user")) c.title = truncateTitle(q, 65) || "Percakapan dokumen";
    c.turns.push({ role: "user", text: q }, {
      role: "assistant",
      text: res.text,
      sourceDocs: docs,
      sourceGoogle: true,
      notes: res.notes ?? [],
      citations: uploaded,
      chart: res.chart,
      trace: res.routing,
    });
    c.previousUpload = q;
    c.references = res.evidence
      .filter((e) => Number.isInteger(e.ordinal))
      .map(({ doc, ordinal, source_key }) => ({ doc, ordinal, source_key }));
    interruptedChats.delete(c.token);
    $("question").value = "";
    rememberDraft(c, "");
  } catch (e) {
    if (e.status === 503 && supportsUploads()) interruptedChats.add(c.token);
    // The provider completed this request when verification was the only failure.
    if (e.status === 502) interruptedChats.delete(c.token);
    askFailures.set(c.token, e.message);
    setThinking(false);
    locked(false);
    drawAttachments();
    showConnection();
    if (rejectAccessCode(e) && activeView === "percakapan") requestAccessCode();
    else if (activeView === "percakapan" && !$("retry-ask").hidden) $("retry-ask").focus({ preventScroll: true });
    else if (activeView === "percakapan" && !activeDrawer() && !preview.open) $("question").focus({ preventScroll: true });
    return;
  }
  setThinking(false);
  locked(false);
  persist();
  draw();
  if (activeView === "percakapan" && !activeDrawer() && !preview.open) {
    const scroll = $("scroll");
    const answer = $("messages").lastElementChild;
    const aboveAnswer = answer.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
    if (aboveAnswer < 0) scroll.scrollTop += aboveAnswer - 8;
    $("question").focus({ preventScroll: true });
  }
}
$("composer").onsubmit = (e) => {
  e.preventDefault();
  submit($("question").value.trim());
};
$("retry-ask").onclick = () => submit($("question").value.trim(), { retryingProvider: true });
$("question").addEventListener("input", () => {
  const c = current();
  rememberDraft(c, $("question").value);
  if (isInterrupted(c)) {
    interruptedChats.delete(c.token);
    showConnection();
  } else {
    syncSend();
  }
});
$("question").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    const c = current();
    submit(e.target.value.trim(), { retryingProvider: isInterrupted(c) });
  }
};
function chooseFiles() {
  if (checkingService) return preparingUpload();
  if (!supportsUploads()) return unavailableUpload();
  if (!canQueryLive()) return requestAccessCode();
  $("files").click();
}
for (const id of ["attach", "panel-attach", "welcome-attach", "collection-attach"]) $(id).onclick = chooseFiles;
$("files").onchange = (event) => {
  const files = [...event.target.files];
  event.target.value = "";
  upload(files);
};
function highlightDrop(over) {
  $("composer").classList.toggle("drop", over && activeView === "percakapan");
  $("welcome-attach").classList.toggle("drop", over && activeView === "percakapan");
  $("collection-attach").classList.toggle("drop", over && activeView === "berkas");
}
for (const type of ["dragover", "drop", "dragleave"])
  document.body.addEventListener(type, (e) => {
    if (!Array.from(e.dataTransfer?.types ?? []).includes("Files")) return;
    e.preventDefault();
    if (type === "dragleave" && document.elementFromPoint(e.clientX, e.clientY)) return;
    const allowed = !busy && !document.querySelector("dialog[open]");
    highlightDrop(type === "dragover" && allowed);
    if (type === "dragover") e.dataTransfer.dropEffect = allowed ? "copy" : "none";
    else if (type === "drop" && allowed) upload([...e.dataTransfer.files]);
  });
$("enable-gemini").onclick = () => {
  current().cloud = true;
  persist();
  showConnection();
  $("question").focus();
};
$("sources-toggle").onclick = $("compose-sources").onclick = () => {
  if (!$("sources").hidden && rightPane === "document" && !narrowLayout.matches) {
    setRightPane("sources");
    $("tab-sources").focus({ preventScroll: true });
    return;
  }
  panel($("sources").hidden, true, "sources");
};
$("tab-sources").onclick = () => setRightPane("sources");
$("tab-document").onclick = () => setRightPane("document");
$("preview-close").onclick = () => closeDocument(false);
$("sidebar-toggle").onclick = () => {
  if (narrowLayout.matches) return;
  if (!$("sources").hidden && compactDesktop.matches) {
    sidebarOverlay = !sidebarOverlay;
  } else {
    sidebarOverlay = false;
    sidebarCollapsed = !sidebarCollapsed;
  }
  syncSidebar();
  if (sidebarOverlay) $("nav-close").focus({ preventScroll: true });
};
$("access-settings").onclick = requestAccessCode;
$("close").onclick = () => {
  if (previewOpen && rightPane === "document" && !narrowLayout.matches) closeDocument(false);
  else panel(false, true);
};
$("sources-backdrop").onclick = () => panel(false, true);
$("nav-toggle").onclick = () => {
  const open = !$("sidebar").classList.contains("open");
  if (open) panel(false);
  showThreads(open, true);
};
$("nav-close").onclick = $("nav-backdrop").onclick = () => {
  if (!narrowLayout.matches) {
    sidebarOverlay = false;
    syncSidebar();
    $("sidebar-toggle").focus({ preventScroll: true });
  } else {
    showThreads(false, true);
  }
};
document.addEventListener("keydown", (event) => {
  if ($("confirm-delete").open || (narrowLayout.matches && preview.open)) return;
  const drawer = activeDrawer();
  if (event.key === "Escape") {
    if (drawer === $("sidebar")) {
      if (narrowLayout.matches) showThreads(false, true);
      else {
        sidebarOverlay = false;
        syncSidebar();
        $("sidebar-toggle").focus({ preventScroll: true });
      }
      return;
    }
    if (drawer === $("sources")) {
      panel(false, true);
      return;
    }
    if (!narrowLayout.matches && !$("sources").hidden && rightPane === "document" && $("document-host").contains(document.activeElement)) {
      setRightPane("sources");
      $("tab-sources").focus({ preventScroll: true });
      return;
    }
  }
  if (event.key !== "Tab" || !drawer) return;
  const stops = [...drawer.querySelectorAll("a[href], button, input")]
    .filter(element => !element.matches(":disabled") && element.getClientRects().length);
  const edge = event.shiftKey ? stops[0] : stops.at(-1);
  if (document.activeElement !== edge && stops.includes(document.activeElement)) return;
  event.preventDefault();
  (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
});

function activateChat(index) {
  closeDocument(false, true);
  sidebarOverlay = false;
  active = index;
  openChat();
  showThreads(false);
  syncSidebar();
  setStatus("");
  $("collection-status").textContent = "";
  refreshLibrary();
  $("question").value = drafts.get(current().token) ?? "";
  persist();
  draw();
}
function switchChat(index) {
  if (busy) return;
  rememberDraft(current(), $("question").value);
  activateChat(index);
  $("question").focus({ preventScroll: true });
}
function startChat(title) {
  closeDocument(false, true);
  rememberDraft(current(), $("question").value);
  const chat = fresh();
  if (title) chat.title = title;
  chats.unshift(chat);
  panel(false);
  activateChat(0);
}
$("new").onclick = () => {
  startChat();
  $("question").focus({ preventScroll: true });
};
async function deleteChat(chat) {
  if (busy) return;
  const index = chats.indexOf(chat);
  const dialog = $("confirm-delete");
  if (index < 0 || dialog.open) return;
  $("delete-description").textContent = "Percakapan “" + chatTitle(chat) + "” beserta lampirannya akan dihapus.";
  dialog.returnValue = "cancel";
  dialog.showModal();
  await new Promise(resolve => dialog.addEventListener("close", resolve, { once: true }));
  if (dialog.returnValue !== "delete") return;
  if (checkingService) await connection;
  if (busy || chats.indexOf(chat) !== index) return;
  if (chat.docs.length && !supportsUploads()) { unavailableUpload(); return; }
  if (chat.docs.length && !canQueryLive()) return requestAccessCode();
  const openThread = current();
  if (openThread === chat) closeDocument(false, true);
  ++libraryRevision;
  locked(true);
  try {
    if (chat.docs.length) await api("uploads/clear", {}, { "X-Chat-Token": chat.token });
    rememberDraft(chat, "");
    askFailures.delete(chat.token);
    interruptedChats.delete(chat.token);
    for (const cacheKey of visualCache.keys()) {
      if (cacheKey.startsWith(chat.token + ":")) visualCache.delete(cacheKey);
    }
    chats.splice(index, 1);
    if (!chats.length) chats.push(fresh());
    active = openThread === chat ? Math.min(index, chats.length - 1) : chats.indexOf(openThread);
    locked(false);
    if (openThread === chat) {
      panel(false);
      activateChat(active);
    } else {
      persist();
      drawThreads();
    }
    const next = $("threads").querySelectorAll(".thread")[Math.min(index, chats.length - 1)];
    if (next && next.getClientRects().length) next.focus({ preventScroll: true });
    else if (openThread === chat) $("question").focus({ preventScroll: true });
  } catch (error) {
    locked(false, error.message);
    if (rejectAccessCode(error) && activeView === "percakapan") requestAccessCode();
    if (activeView === "berkas") $("collection-status").textContent = error.message;
  }
}
$("delete").onclick = () => deleteChat(current());
$("suggest").onclick = $("document-start").onclick = (event) => {
  const question = event.target.closest("button[data-question]")?.dataset.question;
  if (question && !busy) {
    $("question").value = question;
    rememberDraft(current(), question);
    syncSend();
    $("question").focus();
  }
};
async function discoverConnection() {
  base = undefined;
  status = {};
  try {
    const config = await fetch("./live-config.json", { signal: AbortSignal.timeout(5_000) });
    const { endpoint } = config.ok ? await config.json() : {};
    const candidate = endpoint ? new URL(endpoint) : new URL("./api/", location.href);
    if (endpoint) {
      if (candidate.protocol !== "https:" || candidate.search || candidate.hash) throw Error("Alamat layanan analisis tidak valid.");
      if (!candidate.pathname.endsWith("/")) candidate.pathname += "/";
    }
    if (endpoint || !location.hostname.endsWith(".github.io")) {
      const response = await fetch(new URL("status", candidate), { signal: AbortSignal.timeout(5_000) });
      const capabilities = response.ok ? await response.json() : {};
      if (capabilities.engine) {
        status = capabilities;
        base = candidate;
      }
    }
  } catch {}
  checkingService = false;
  $("code-label").hidden = !status.requiresCode;
  draw();
}

const viewTitles = { percakapan: "Chat dokumen", berkas: "Berkas percakapan" };
const chatShell = document.querySelector(".chat-shell");
const workspaceContent = document.querySelector(".workspace-content");
const chatMain = document.querySelector(".chat-main");
const connectionButtons = ["retry-connection", "source-retry", "collection-retry"].map($);
const cloudDescriptions = {
  question: "cloud-notice",
  attach: "cloud-notice",
  "welcome-attach": "cloud-notice",
  "panel-attach": "cloud-help",
  "collection-attach": "collection-cloud-notice",
};
const narrowLayout = matchMedia("(max-width: 1023px)");
const compactDesktop = matchMedia("(min-width: 1024px) and (max-width: 1379px)");
let activeView, libraryRevision = 0, previewRevision = 0;
let sidebarCollapsed = false, sidebarOverlay = false, rightPane = "sources", previewOpen = false, previewAbort;
let reparentingPreview = false;

function drawCollection() {
  const chat = current();
  $("collection-scope").textContent = chatTitle(chat);
  const groups = new Map();
  for (const file of chat.docs) {
    const category = fileCategory(file.name);
    if (!groups.has(category)) groups.set(category, []);
    groups.get(category).push(file);
  }
  const content = $("file-groups");
  content.replaceChildren();
  if (!groups.size) {
    content.append(node("p", "Belum ada berkas dalam percakapan ini.", "empty-files"));
    return;
  }
  for (const [category, files] of groups) {
    const folder = node("details", null, "file-folder");
    folder.open = true;
    const heading = node("summary", category);
    heading.append(node("small", String(files.length)));
    folder.append(heading);
    for (const file of files) {
      const row = node("div", null, "file-row");
      const metadata = node("div", null, "file-row-meta");
      metadata.append(node("span", file.name));
      const contents = describeComponents(file.components);
      if (contents) metadata.append(node("small", contents));
      row.append(metadata);
      const open = documentButton(file, "Buka", "text-link");
      row.append(open);
      folder.append(row);
    }
    content.append(folder);
  }
}

async function refreshLibrary() {
  if (!canQueryLive() || !supportsUploads() || busy) return;
  const revision = ++libraryRevision;
  const chat = current();
  try {
    const files = await api("uploads/library", {});
    if (revision !== libraryRevision || chat !== current() || busy) return;
    const refreshed = new Map(files.map(file => [file.doc, file]));
    const docs = [];
    for (const existing of chat.docs) {
      const latest = refreshed.get(existing.doc);
      if (!latest) continue;
      docs.push({ ...existing, ...latest, selected: existing.selected ?? true });
      refreshed.delete(existing.doc);
    }
    for (const latest of refreshed.values()) docs.push({ ...latest, selected: true });
    if (JSON.stringify(docs) === JSON.stringify(chat.docs)) return;
    chat.docs = docs;
    persist();
    draw();
  } catch (error) {
    if (revision !== libraryRevision || chat !== current() || busy) return;
    rejectAccessCode(error);
    if (activeView === "berkas") $("collection-status").textContent = error.message;
  }
}

const preview = $("file-preview");
let previewOpener, disposePreview;

function sheetName(value, lang = "id") {
  if (lang === "en") {
    return value
      .replace(/^(?:Sheet\s+)+/i, "Sheet ")
      .replace(/\bHalaman\s+/g, "Page ")
      .replace(/\bbaris\s+/g, "rows ")
      .replace(/\bsel\s+/g, "cells ")
      .replace(/\bbagian\s+/g, "part ");
  }
  return value.replace(/^(?:Sheet\s+)+/i, "Lembar ");
}

function locationName(value, lang = "id") {
  return sheetName(value, lang).replace(/^#{1,6}\s+/, "");
}

function previewPicture({ mime, label, alt = label }, load) {
  const figure = node("figure", null, "reader-picture");
  const caption = node("figcaption", label + " · memuat…");
  figure.append(caption);
  const controller = new AbortController();
  let url;
  if (/^image\/(?:avif|bmp|gif|jpeg|png|webp)$/i.test(mime)) {
    load(controller.signal).then(blob => {
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob.slice(0, blob.size, mime));
      const image = node("img");
      image.alt = alt;
      image.onload = () => { caption.textContent = label; };
      image.onerror = () => {
        image.remove();
        caption.textContent = label + " tidak dapat ditampilkan.";
      };
      image.src = url;
      figure.prepend(image);
    }).catch(() => {
      if (!controller.signal.aborted) caption.textContent = label + " tidak dapat ditampilkan.";
    });
  } else caption.textContent = [label, mime].filter(Boolean).join(" · ");
  return {
    figure,
    dispose() {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    },
  };
}

function buildPreview(data, target, originalPicture, readingNotes, loadVisual) {
  const body = $("preview-body");
  const select = $("preview-part");
  const previous = $("preview-prev");
  const next = $("preview-next");
  const fragments = data.passages;
  const pdfPages = data.pages?.map(page => ({
    ...page, location: "Halaman " + page.page, pdfPage: true,
  })) ?? [];
  const assets = new Map(fragments.filter(part => part.metadata?.asset)
    .map(part => [part.metadata.asset, part]));
  const markdown = isMarkdown(data.name) && typeof data.markdown === "string"
    ? { body: data.markdown, location: "Dokumen lengkap", full: true } : null;
  const parts = pdfPages.length ? pdfPages : markdown ? [markdown, ...fragments] : fragments;
  const sourceIndex = locatePassage(fragments, target);
  const source = fragments[sourceIndex];
  const pageIndex = pdfPages.findIndex(page => page.page === source?.metadata?.page);
  const initial = sourceIndex === -1 ? 0 : pdfPages.length
    ? Math.max(0, pageIndex) : sourceIndex + Number(Boolean(markdown));
  select.replaceChildren();
  let priorTable, group;
  for (const [i, fragment] of parts.entries()) {
    const table = fragment.grid?.table;
    if (table && table !== priorTable) {
      group = node("optgroup");
      group.label = locationName(table);
      select.append(group);
    }
    const label = table ? fragment.location.slice(table.length).replace(/^\s*·\s*/, "") : fragment.location;
    const option = node("option", locationName(label || fragment.location));
    option.value = i;
    (table ? group : select).append(option);
    priorTable = table;
  }
  $("preview-navigation").hidden = parts.length < 2;
  let visuals = [];

  function clearVisuals() {
    for (const picture of visuals) picture.dispose();
    visuals = [];
  }

  function renderMarkdownAsset(alt, dest, part) {
    const asset = assets.get(dest) ?? (part?.metadata?.asset === dest && part?.visual ? part : null);
    if (!asset?.visual) return null;
    const picture = previewPicture(
      { mime: asset.visual.mime, label: alt || asset.visual.label || "Gambar sumber", alt: alt || asset.visual.label || "Gambar" },
      signal => loadVisual(asset, signal),
    );
    visuals.push(picture);
    return picture.figure;
  }

  function showPdfPage(part) {
    if (part.rotation) body.append(node("p", "Rotasi pada PDF asli " + part.rotation + "°", "reader-grid-title"));
    if (!part.body.trim()) {
      body.append(node("p", "Belum ada teks atau visual yang terbaca pada halaman ini.", "reader-empty"));
      return;
    }
    function appendPageText(text) {
      const section = markdownDocument(text, {
        tableLabel: "Tabel pada " + part.location,
        image: (alt, dest) => renderMarkdownAsset(alt, dest, part),
      });
      section.classList.add("pdf-markdown");
      body.append(section);
    }
    const pattern = /^!\[[^\r\n\]]*\]\((assets\/halaman-\d+-\d+\.png)\)\s*$/gm;
    let start = 0;
    for (const match of part.body.matchAll(pattern)) {
      const asset = assets.get(match[1]);
      if (!asset || asset.metadata.page !== part.page) continue;
      const section = part.body.slice(start, match.index).trim();
      if (section) appendPageText(section);
      const picture = previewPicture(asset.visual, signal => loadVisual(asset, signal));
      visuals.push(picture);
      body.append(picture.figure);
      start = match.index + match[0].length;
    }
    const tail = part.body.slice(start).trim();
    if (tail) appendPageText(tail);
  }

  function show(index, rowNumber, citedPart) {
    select.value = index;
    previous.disabled = index < 1;
    next.disabled = index >= parts.length - 1;
    clearVisuals();
    body.replaceChildren();
    if (readingNotes) body.append(readingNotes);
    if (originalPicture) body.append(originalPicture);
    const part = parts[index];
    if (!part) {
      body.append(node("p", "Tidak ada isi yang dapat ditampilkan.", "reader-empty"));
      return;
    }
    const grid = part.grid;
    if (!part.full) body.append(node("h3", locationName(part.location), "reader-location"));
    const skipTopVisual = hasInlineImage(part.body, part.metadata?.asset);
    if (part.visual && !originalPicture && !skipTopVisual) {
      const visual = previewPicture({ mime: part.visual.mime, label: part.visual.label || "Gambar sumber" },
        signal => loadVisual(part, signal));
      visuals.push(visual);
      body.append(visual.figure);
    }
    if (part.pdfPage) showPdfPage(part);
    else if (grid && !isMarkdown(data.name)) {
      if (grid.title) body.append(node("p", grid.title, "reader-grid-title"));
      body.append(sheetDocument(grid, locationName(part.location)));
    } else if (hasMarkdown(data.name, part)) {
      body.append(markdownDocument(part.body, {
        image: (alt, dest) => renderMarkdownAsset(alt, dest, part),
      }));
    } else body.append(documentText(part.body));
    body.scrollTop = 0;
    if (part.pdfPage && citedPart) {
      const tableNumber = /^Halaman \d+ · tabel (\d+)\b/.exec(citedPart.location)?.[1];
      if (tableNumber) {
        const heading = Array.from(body.querySelectorAll(".pdf-markdown :is(h3, h4, h5, h6)"))
          .find(element => element.textContent.toLowerCase() === "tabel " + tableNumber);
        const table = heading?.nextElementSibling;
        if (table?.classList.contains("table-wrap")) {
          table.classList.add("cited-pdf-table");
          table.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }
    }
    if (Number.isInteger(rowNumber)) {
      const sourceRow = body.querySelector(`[data-sheet-row="${rowNumber}"]`);
      if (sourceRow) {
        sourceRow.classList.add("referenced-row");
        sourceRow.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  }

  select.onchange = () => show(Number(select.value));
  const step = (delta, button) => {
    show(Number(select.value) + delta);
    if (button.disabled) select.focus();
  };
  previous.onclick = () => step(-1, previous);
  next.onclick = () => step(1, next);
  show(initial, sourceIndex !== -1 ? target.row : undefined, source);
  return { foundSource: sourceIndex !== -1, dispose: clearVisuals };
}

function mountReader() {
  const readerRoot = $("reader-root");
  if (narrowLayout.matches) {
    if (readerRoot.parentElement !== preview) preview.append(readerRoot);
    if (!$("sources").hidden && rightPane === "document") {
      rightPane = "sources";
      syncRightPaneTabs();
      panel(false);
    }
    if (previewOpen && !preview.open) preview.showModal();
  } else {
    if (preview.open) {
      reparentingPreview = true;
      preview.close();
      reparentingPreview = false;
    }
    const host = $("document-host");
    if (readerRoot.parentElement !== host) host.append(readerRoot);
    if (previewOpen) panel(true, false, "document");
  }
}

function finishCloseFocus() {
  const opener = previewOpener;
  previewOpener = undefined;
  if (!opener) return;
  const visible = (element) => element.isConnected && (element.checkVisibility?.() ?? Boolean(element.getClientRects().length));
  const equivalent = [...$(activeView).querySelectorAll("[data-open-document]")].find(button =>
    button.dataset.openDocument === opener.dataset.openDocument &&
    button.dataset.openPart === opener.dataset.openPart && visible(button));
  (visible(opener) ? opener : equivalent ?? $(activeView === "berkas" ? "files-title" : "question")).focus({ preventScroll: true });
}

function closeDocument(returnToSources = false, forceDispose = false) {
  if (!previewOpen && !forceDispose && !previewAbort) return;
  ++previewRevision;
  previewAbort?.abort();
  previewAbort = undefined;
  disposePreview?.();
  disposePreview = undefined;
  previewOpen = false;
  $("tab-document").hidden = true;
  setRightPane("sources");
  if (preview.open) {
    reparentingPreview = true;
    preview.close();
    reparentingPreview = false;
  }
  if (!narrowLayout.matches) {
    if (returnToSources) panel(true, true, "sources");
    else if (!$("sources").hidden) panel(false, !forceDispose);
  }
  if (!forceDispose) finishCloseFocus();
  else previewOpener = undefined;
}

async function openDocument(file, target, opener) {
  const chat = current();
  if (checkingService) await connection;
  if (chat !== current()) return;
  if (!supportsUploads()) return unavailableUpload();
  if (!canQueryLive()) return requestAccessCode();
  previewAbort?.abort();
  const controller = new AbortController();
  previewAbort = controller;
  const revision = ++previewRevision;
  previewOpen = true;
  const active = () => previewOpen && revision === previewRevision && chat === current();
  disposePreview?.();
  disposePreview = undefined;
  previewOpener = opener;
  $("preview-title").textContent = file.name;
  $("preview-status").textContent = "Membaca isi berkas…";
  $("preview-download-status").textContent = "";
  $("preview-navigation").hidden = true;
  $("preview-body").replaceChildren();
  const download = $("download-original");
  const markdownDownload = $("download-markdown");
  const pageDownload = $("download-page");
  download.hidden = true;
  markdownDownload.hidden = true;
  pageDownload.hidden = true;
  $("tab-document").hidden = false;
  setRightPane("document");
  mountReader();
  try {
    const data = await api("uploads/read", { doc: file.doc }, {}, false, controller.signal);
    if (!active()) return;
    const imageType = /\.png$/i.test(data.name) ? "image/png" : /\.jpe?g$/i.test(data.name) ? "image/jpeg" : "";
    let pictureBlob;
    const picture = data.has_original && imageType ? previewPicture({ mime: imageType, label: "Gambar asli", alt: data.name }, async signal => {
      pictureBlob = await api("uploads/original", { doc: file.doc }, {}, true, signal);
      return pictureBlob;
    }) : null;
    disposePreview = () => picture?.dispose();
    $("preview-title").textContent = data.name;
    const knownFile = chat.docs.find(doc => doc.doc === file.doc);
    const warnings = data.warnings ?? knownFile?.warnings;
    let readingNotes;
    if (warnings?.length) {
      readingNotes = details("Catatan pembacaan berkas");
      const list = node("ul");
      for (const warning of warnings) list.append(node("li", warning));
      readingNotes.append(list);
    }
    const reader = buildPreview(data, target, picture?.figure, readingNotes,
      ({ ordinal, source_key }, signal) => fetchVisualBlob(file.doc, ordinal, source_key, signal, chat.token));
    disposePreview = () => {
      reader.dispose();
      picture?.dispose();
    };
    const status = [data.passages.length + " bagian siap dibaca"];
    const contents = describeComponents(data.components ?? knownFile?.components);
    if (contents) status.push(contents);
    if (!data.has_original) status.push("Unggah ulang untuk menyimpan berkas asli.");
    if (!reader.foundSource && (target.ordinal != null || target.row != null || target.title)) status.push("Bagian sumber tidak tersedia. Awal berkas ditampilkan.");
    $("preview-status").textContent = status.join(" · ");
    download.hidden = !data.has_original;
    if (/\.pdf$/i.test(data.name) && typeof data.markdown === "string" && data.markdown.trim()) {
      markdownDownload.hidden = false;
      const hasIllustrations = data.passages.some(part => part.metadata?.asset);
      markdownDownload.textContent = hasIllustrations ? "Unduh teks + gambar" : "Unduh ringkasan teks";
      markdownDownload.disabled = false;
      const downloadMarkdown = async (button, page) => {
        const selected = page && data.pages.find(part => part.page === page);
        const packaged = page
          ? data.passages.some(part => part.metadata?.asset && part.metadata.page === page)
          : hasIllustrations;
        const filename = data.name.replace(/\.pdf$/i, "") + (page ? "-halaman-" + page : "");
        if (!packaged) {
          const text = selected ? data.markdown.split("\n---\n", 1)[0] + "\n---\n\n" + selected.export : data.markdown;
          downloadBlob(new Blob([text], { type: "text/markdown;charset=utf-8" }), filename + ".md");
          return;
        }
        button.disabled = true;
        try {
          const zip = await api("uploads/markdown", { doc: file.doc, page }, {}, true);
          if (active()) downloadBlob(zip, filename + "-markdown.zip");
        } catch (error) {
          if (active()) $("preview-download-status").textContent = error.message;
        } finally {
          if (active()) button.disabled = false;
        }
      };
      markdownDownload.onclick = () => downloadMarkdown(markdownDownload);
      if (data.pages?.length) {
        $("preview-navigation").hidden = false;
        pageDownload.hidden = false;
        pageDownload.disabled = false;
        pageDownload.onclick = () => downloadMarkdown(pageDownload, data.pages[Number($("preview-part").value)].page);
      }
    }
    download.disabled = false;
    download.onclick = async () => {
      download.disabled = true;
      $("preview-download-status").textContent = "";
      try {
        const blob = pictureBlob ?? await api("uploads/original", { doc: file.doc }, {}, true);
        downloadBlob(blob, data.name);
      } catch (error) {
        if (active()) $("preview-download-status").textContent = error.message;
      } finally {
        if (active()) download.disabled = false;
      }
    };
  } catch (error) {
    if (error.name !== "AbortError" && active()) $("preview-status").textContent = error.message;
  }
}

preview.addEventListener("close", () => {
  if (reparentingPreview || preview.open) return;
  closeDocument(false);
});

function activeDrawer() {
  if (narrowLayout.matches && $("sidebar").classList.contains("open")) return $("sidebar");
  if (!narrowLayout.matches && sidebarOverlay) return $("sidebar");
  if (narrowLayout.matches && !$("sources").hidden) return $("sources");
  return null;
}

function syncDrawers() {
  const drawer = activeDrawer();
  workspaceContent.inert = drawer === $("sidebar");
  $("sources").inert = drawer === $("sidebar");
  $("sidebar").inert = chatMain.inert = drawer === $("sources");
  document.querySelector(".mobile-bar").inert = Boolean(drawer);
  document.querySelector(".skip-link").inert = Boolean(drawer);
  $("source-status").hidden = $("sources").hidden || rightPane === "document";
  for (const id of ["sidebar", "sources"]) {
    const panelEl = $(id);
    if (panelEl === drawer) {
      panelEl.setAttribute("role", "dialog");
      panelEl.setAttribute("aria-modal", "true");
    } else {
      panelEl.removeAttribute("role");
      panelEl.removeAttribute("aria-modal");
    }
  }
}

function showView(view, focus = false) {
  activeView = Object.hasOwn(viewTitles, view) ? view : "percakapan";
  for (const id of Object.keys(viewTitles)) $(id).hidden = id !== activeView;
  for (const link of $("sidebar").querySelectorAll("[data-view]")) {
    if (link.dataset.view === activeView) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  sidebarOverlay = false;
  showThreads(false);
  syncSidebar();
  highlightDrop(false);
  drawThreads();
  document.title = viewTitles[activeView] + " · Spektrum";
  workspaceContent.scrollTop = 0;
  const skip = document.querySelector(".skip-link");
  const chat = activeView === "percakapan";
  skip.hash = chat ? "question" : "files-title";
  skip.textContent = chat ? "Ke kolom pertanyaan" : "Ke daftar berkas";
  if (chat) {
    if (focus) $("question").focus({ preventScroll: true });
    return;
  }
  if (!previewOpen) panel(false);
  if (focus) $(activeView).querySelector("h1").focus({ preventScroll: true });
  drawCollection();
  if (!checkingService) refreshLibrary();
}

function openChat() {
  if (activeView !== "percakapan") {
    history.pushState(null, "", "#percakapan");
    showView("percakapan");
  }
}

narrowLayout.addEventListener("change", () => {
  showThreads(false);
  mountReader();
  syncSidebar();
  syncDrawers();
  const drawer = activeDrawer();
  if (drawer === $("sources") && !drawer.contains(document.activeElement)) $("close").focus();
});
compactDesktop.addEventListener("change", () => {
  syncSidebar();
});
$("sidebar").addEventListener("click", (event) => {
  const link = event.target.closest("a[data-view]");
  if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  showView(link.dataset.view, true);
});
window.addEventListener("hashchange", () => showView(location.hash.slice(1), true));
document.querySelector(".skip-link").onclick = (event) => {
  event.preventDefault();
  $(event.currentTarget.hash.slice(1)).focus();
};
$("code").addEventListener("input", () => {
  ++libraryRevision;
  invalidCode = false;
  showConnection();
});
$("code").addEventListener("change", refreshLibrary);
for (const button of connectionButtons) button.onclick = async () => {
  checkingService = true;
  showConnection();
  if (activeView === "berkas") $("collection-status").textContent = "Memeriksa layanan unggahan…";
  connection = discoverConnection();
  await connection;
  if (activeView === "berkas") $("collection-status").textContent = supportsUploads() ? "Layanan unggahan terhubung." : "Layanan unggahan belum terhubung.";
  refreshLibrary();
  if (document.activeElement !== document.body) return;
  if (!button.hidden) button.focus();
  else $(activeView === "berkas" ? "collection-attach" : $("sources").hidden ? "question" : "panel-attach").focus();
};
connection = discoverConnection();
connection.then(refreshLibrary);
$("question").value = drafts.get(current().token) ?? "";
mountReader();
syncSidebar();
syncRightPaneTabs();
showView(location.hash.slice(1));
draw();
