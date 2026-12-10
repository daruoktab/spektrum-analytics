import { describeComponents, downloadBlob, fileCategory } from "./lib/workspace-files.js";
import { hasInlineImage, locatePassage, markdownDocument, sheetDocument } from "./lib/document-reader.js";
import {
  ASK_TIMEOUT_MS, UPLOAD_TIMEOUT_MS, ChatRequestError, askRecoveryMessage, postChatRequest,
  runUploadBatch, uploadFeedback, withChatLock,
} from "./lib/chat-recovery.js?v=15";
import { groupChatCitations } from "./lib/chat-citations.js";
import { boundedReferences, historyReferenceLimit, restoredReferences } from "./lib/chat-references.js?v=17";
import { apiCandidatesFor, fetchApi } from "./lib/api-endpoint.js?v=16";
const $ = (id) => document.getElementById(id);
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
const sessionPrefix = "spektrum-chat-v2:";
const sessionKey = (endpoint) => sessionPrefix + encodeURIComponent(endpoint);
const isChatId = (value) => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
function fresh() {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
  return {
    token,
    title: "Percakapan baru",
    docs: [],
    turns: [],
    cloud: true,
    previousUpload: "",
  };
}
let chats, active, sessionEndpoint, drafts = new Map();
const current = () => chats?.[active];
function restoreSession(endpoint) {
  if (sessionEndpoint === endpoint && chats) return;
  sessionEndpoint = endpoint;
  drafts = new Map();
  askFailures.clear();
  const key = sessionKey(endpoint);
  const tokens = new Set();
  // v1 never recorded its endpoint. Do not send unbound legacy tokens to any API.
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(key)); } catch {}
  const stored = saved?.endpoint === endpoint && Array.isArray(saved.chats) ? saved.chats : [];
  const selectedChat = Number.isInteger(saved?.active) ? stored[saved.active] : null;
  chats = stored.filter(chat => {
    if (!isChatId(chat?.token) || tokens.has(chat.token) || typeof chat.title !== "string" ||
        !Array.isArray(chat.docs) || !Array.isArray(chat.turns)) return false;
    tokens.add(chat.token);
    return true;
  });
  active = Math.max(0, chats.indexOf(selectedChat));
  if (!chats.length) chats = [fresh()];
  for (const chat of chats) {
    chat.docs = [...new Map(chat.docs.filter(file => isChatId(file?.doc) && typeof file.name === "string")
      .map(file => [file.doc, { ...file, selected: file.selected !== false }])).values()];
    chat.turns = chat.turns.filter(turn => turn && (typeof turn.text === "string" ||
      (Number.isInteger(turn.upload?.ready) && Number.isInteger(turn.upload?.total))));
    if (!Array.isArray(chat.references)) chat.references = [];
    if (typeof chat.previousUpload !== "string") chat.previousUpload = "";
    chat.cloud = true;
  }
  try {
    const data = JSON.parse(sessionStorage.getItem(key + "-drafts"));
    if (Array.isArray(data)) for (const pair of data) {
      if (Array.isArray(pair) && tokens.has(pair[0]) && typeof pair[1] === "string") drafts.set(...pair.slice(0, 2));
    }
  } catch {}
  persist();
}
function rememberDraft(chat, value) {
  if (base?.href !== sessionEndpoint || !chats?.includes(chat)) return;
  if (value) drafts.set(chat.token, value);
  else drafts.delete(chat.token);
  try {
    sessionStorage.setItem(sessionKey(sessionEndpoint) + "-drafts", JSON.stringify([...drafts]));
  } catch {}
}
const askFailures = new Map();
let base, busy = false, workspaceLife, probe, codeOrigin, accessToken = "";
let activeHistoryReferenceLimit;
let sourceOpener;
function canQueryLive() { return Boolean(workspaceLife && !workspaceLife.signal.aborted); }
const canAsk = canQueryLive;
function syncSend() {
  $("send").disabled = busy || !canAsk() || !$("question").value.trim();
}
function persist() {
  if (!canQueryLive() || base.href !== sessionEndpoint) return;
  try {
    sessionStorage.setItem(sessionKey(sessionEndpoint), JSON.stringify({ endpoint: sessionEndpoint, chats, active }));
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
  const mobile = narrowLayout.matches;
  const mobileOpen = mobile && $("sidebar").classList.contains("open");
  if (compactDesktop.matches && !$("sources").hidden) sidebarCollapsed = true;
  else sidebarOverlay = false;
  chatShell.classList.toggle("sidebar-collapsed", !mobile && sidebarCollapsed);
  chatShell.classList.toggle("sidebar-overlay", sidebarOverlay);
  $("nav-backdrop").hidden = !mobileOpen && !sidebarOverlay;
  const expanded = mobile ? mobileOpen : !sidebarCollapsed || sidebarOverlay;
  const toggle = $("sidebar-toggle");
  toggle.setAttribute("aria-expanded", String(expanded));
  toggle.title = expanded ? "Sembunyikan menu ruang kerja" : "Tampilkan menu ruang kerja";
  toggle.setAttribute("aria-label", toggle.title);
  syncDrawers();
}
function panel(open, focus = false, targetPane = null) {
  if (open && $("sources").hidden) sourceOpener = document.activeElement === document.body ? null : document.activeElement;
  if (open && targetPane) rightPane = targetPane;
  $("sources").hidden = !open;
  $("sources-backdrop").hidden = !open || !narrowLayout.matches;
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
  if (!canQueryLive()) return;
  $("ask-status").textContent = askFailures.get(current().token) ?? "";
  syncSend();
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

async function fetchVisualBlob(doc, ordinal, sourceKey, signal, scope) {
  requireChatScope(scope);
  const cacheKey = `${scope.token}:${doc}:${ordinal}:${sourceKey ?? ""}`;
  if (visualCache.has(cacheKey)) return visualCache.get(cacheKey);
  const blob = await api("uploads/visual", { doc, ordinal, source_key: sourceKey }, scope, true, signal);
  if (visualCache.size >= 80) visualCache.delete(visualCache.keys().next().value);
  visualCache.set(cacheKey, blob);
  return blob;
}

function draw() {
  if (!canQueryLive()) return;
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
  const chat = current(), life = workspaceLife;
  button.onclick = () => {
    if (life === workspaceLife && chat === current()) return openDocument(file, target, button);
  };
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
function chartFigure(plot, language = plot?.language) {
  const en = language === "en", locale = en ? "en-US" : "id-ID";
  const text = value => typeof value === "string" ? value.trim() : "";
  const validNumber = value => (typeof value === "string" || typeof value === "number") &&
    /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(String(value)) && Number.isFinite(Number(value)) &&
    (Number(value) !== 0 || !/[1-9]/.test(String(value).split(/e/i)[0]));
  const labels = new Set();
  if (!plot || !["line", "bar"].includes(plot.kind) || !text(plot.x) || !text(plot.y) ||
      !Array.isArray(plot.points) || plot.points.length < 2 || plot.points.length > 200 ||
      !plot.points.every(p => {
        if (!p || !text(p.label) || labels.has(p.label) || !validNumber(p.value)) return false;
        labels.add(p.label);
        return true;
      })) {
    return node("p", en ? "Chart unavailable: the series is incomplete or invalid." :
      "Grafik tidak tersedia: data tidak lengkap atau tidak valid.", "chart-status");
  }
  const units = { number: "", percent: "%", IDR: en ? "IDR" : "Rp",
    "IDR billion": en ? "IDR billion" : "Rp miliar", "IDR million": en ? "IDR million" : "Rp juta" };
  const rawUnit = text(plot.unit);
  const unit = Object.hasOwn(units, rawUnit) ? units[rawUnit] : rawUnit;
  const axis = text(plot.y), folded = axis.toLocaleLowerCase(locale), suffix = unit.toLocaleLowerCase(locale);
  const includesUnit = !unit || folded === suffix || folded.endsWith(" " + suffix) || folded.endsWith("(" + suffix + ")");
  const valueAxis = includesUnit ? axis : axis + " (" + unit + ")";
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 20 });
  const formatNumber = value => {
    // Preserve the source decimal string; converting to Number first can round it.
    const raw = String(value), [mantissa, exponent = "0"] = raw.toLowerCase().split("e");
    const decimals = (mantissa.split(".")[1]?.length ?? 0) - Number(exponent);
    return decimals > 20 ? raw.replace(".", en ? "." : ",") : number.format(value);
  };
  const file = { doc: plot.doc, name: plot.file }, pdf = /\.pdf$/i.test(file.name);
  const sourceLocation = value => {
    const name = locationName(value, en ? "en" : "id");
    return en && pdf ? name.replace(/( · )tabel (?=\d)/gi, "$1Table ") : name;
  };
  const sources = plot.points.map(p => {
    const target = {};
    if (Number.isInteger(p.ordinal) && p.ordinal >= 0) target.ordinal = p.ordinal;
    for (const key of ["location", "source_key"]) if (text(p[key])) target[key] = p[key];
    const cell = !pdf && text(p.cell), table = text(p.table) || text(plot.table);
    if (cell) target.cell = cell;
    const cellRow = cell && /(?:^|!)\$?[A-Z]{1,3}\$?(\d+)$/i.exec(cell);
    const row = Number.isInteger(p.row) ? p.row : cellRow ? Number(cellRow[1]) : null;
    if (!pdf && row > 0 && table) Object.assign(target, { row, table });
    if (text(p.table)) target.table = p.table;
    const parts = [];
    if (cell || target.row) {
      if (table) parts.push(locationName(table, en ? "en" : "id"));
      parts.push(cell || ((en ? "Row " : "Baris ") + row));
    } else if (target.location) parts.push(sourceLocation(target.location));
    const linked = file.doc && (target.source_key || target.location || (target.table && target.row));
    const label = parts.join(" · ") || (linked ? (en ? "Open source" : "Buka sumber") : (en ? "Source unavailable" : "Sumber tidak tersedia"));
    return { target, label, linked };
  });
  const formattedValues = plot.points.map(p => formatNumber(p.value));
  const figure = node("figure", null, "upload-chart");
  figure.lang = en ? "en" : "id";
  const title = valueAxis + (en ? " by " : " menurut ") + plot.x;
  figure.append(node("figcaption", title));
  if (text(plot.filter)) figure.append(node("p", plot.filter));
  const frame = node("div", null, "chart-frame");
  const canvas = node("canvas");
  canvas.setAttribute("aria-label", title);
  canvas.setAttribute("role", "img");
  frame.append(canvas);
  figure.append(frame);
  const data = details(en ? "View " + plot.points.length + " values and their sources" :
    "Lihat " + plot.points.length + " nilai dan sumbernya");
  const wrap = node("div", null, "table-wrap");
  wrap.tabIndex = 0;
  wrap.setAttribute("role", "region");
  wrap.setAttribute("aria-label", title);
  const table = node("table");
  table.append(node("caption", title, "visually-hidden"));
  const header = table.createTHead().insertRow();
  for (const label of [plot.x, valueAxis, en ? "Source" : "Sumber"]) {
    const column = node("th", label);
    column.scope = "col";
    header.append(column);
  }
  const body = table.createTBody();
  plot.points.forEach((p, i) => {
    const row = body.insertRow(), label = node("th", p.label);
    label.scope = "row";
    row.append(label);
    row.insertCell().textContent = formattedValues[i];
    const { linked, target, label: sourceLabel } = sources[i];
    const source = row.insertCell();
    if (linked) {
      const button = documentButton(file, sourceLabel, "text-link", target);
      button.setAttribute("aria-label", [en ? "Open source" : "Buka sumber", p.label, sourceLabel, file.name].filter(Boolean).join(" · "));
      source.append(button);
    } else source.textContent = sourceLabel;
  });
  wrap.append(table);
  data.append(wrap);
  figure.append(data);
  import("./vendor/upload-chart.js").then(({ renderChart }) => {
    if (canvas.isConnected) mountedCharts.add(renderChart(canvas, plot, {
      locale, valueAxis, formattedValues, sourceLabels: sources.map(s => s.linked ? s.label : ""),
    }));
  }).catch(() => {
    frame.className = "chart-status";
    frame.replaceChildren(node("p", en ? "Chart unavailable. The source values are in the table below." :
      "Grafik tidak dapat ditampilkan. Nilai sumber tersedia pada tabel di bawah."));
    data.open = true;
  });
  return figure;
}

const actionNames = {
  id: {
    search: "Cari kutipan", summarize: "Ringkas dokumen", compare_documents: "Bandingkan dokumen",
    investigate: "Telusuri penyebab", annual: "Hitung perubahan tahunan", fiscal_compare: "Bandingkan dua tahun fiskal",
    annual_investigate: "Hitung perubahan tahunan dan telusuri penyebabnya", plot: "Buat grafik dari tabel",
    sum: "Hitung total", average: "Hitung rata-rata", minimum: "Cari nilai minimum", maximum: "Cari nilai maksimum",
    reopen: "Buka kembali rujukan", catalog: "Daftar sumber", clarify: "Perjelas pertanyaan",
    greet: "Salam", help: "Panduan ruang dokumen", write: "Jelaskan atau olah teks dokumen",
    outside_documents: "Arahkan ke ruang lingkup dokumen",
  },
  en: {
    search: "Search excerpts", summarize: "Summarize documents", compare_documents: "Compare documents",
    investigate: "Investigate causes", annual: "Compute annual change", fiscal_compare: "Compare two fiscal years",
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
  const scope = chatScope(current());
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
    proseLanguage: lang,
    tableLabel: lang === "en" ? "Table in answer" : "Tabel dalam jawaban",
    citation(number, marker) {
      const source = citations.get(number);
      if (source) return documentButton({ doc: source.doc, name: citationName(source) }, marker, "inline-citation", source);
    },
  });
  answer.classList.add("chat-markdown");
  groupChatCitations(answer, lang);
  const header = node("div", null, "answer-header");
  const meta = node("div", null, "answer-meta");
  meta.append(node("div", "Spektrum", "answer-label"));
  if (turn.trace?.language) meta.append(node("span", turn.trace.language.toUpperCase(), "lang-pill"));
  if (turn.partial) meta.append(node("strong", lang === "en" ? "Partial answer" : "Jawaban parsial", "partial-label"));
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
  if (turn.chart) block.append(chartFigure(turn.chart, lang));
  const legacySearch = ["Kutipan yang sesuai ditemukan di bawah.", "Pencarian lokal menemukan kutipan terkait. Buka sumber di bawah untuk membaca isinya."].includes(turn.text);
  const localSearch = turn.localSearch || legacySearch;
  for (const note of turn.notes ?? []) block.append(node("p", note));
  const evidenceGroup = evidence.length >= 3 && !localSearch
    ? details(lang === "en" ? `View ${evidence.length} retrieved passages` : `Lihat ${evidence.length} bagian yang ditemukan`)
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
              signal => fetchVisualBlob(c.doc, c.ordinal, c.source_key, signal, scope),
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
    "delete",
    "files",
    "panel-attach",
  ])
    $(id).disabled = flag;
  syncSend();
  $("composer").setAttribute("aria-busy", String(flag));
  for (const control of document.querySelectorAll("#library input, #threads button")) control.disabled = flag;
}
function chatScope(chat) {
  return { token: chat.token, life: workspaceLife, endpoint: base, referenceLimit: activeHistoryReferenceLimit };
}
function requireChatScope({ life, endpoint }) {
  if (!life || life !== workspaceLife || endpoint !== base || life.signal.aborted) {
    throw Error("Ruang analisis belum aktif.");
  }
}
function apiHeaders(body, token, extra = {}) {
  const headers = { ...extra, "X-Chat-Token": token };
  if (accessToken) headers.Authorization = "Bearer " + accessToken;
  if (!(body instanceof File)) headers["Content-Type"] = "application/json";
  return headers;
}
async function api(path, body, scope, binary = false, signal) {
  requireChatScope(scope);
  const { life, endpoint, token } = scope;
  let res, data;
  try {
    res = await workspaceFetch(new URL(path, endpoint), {
      method: "POST", headers: apiHeaders(body, token),
      body: body instanceof File ? body : JSON.stringify(body), signal,
    });
    data = binary && res.ok ? await res.blob() : await res.json();
  } catch (error) {
    if (life === workspaceLife && !signal?.aborted && error instanceof TypeError) backendUnavailable();
    throw error;
  }
  life.signal.throwIfAborted();
  if (!res.ok)
    throw Object.assign(Error(
      typeof data.detail === "string"
        ? data.detail
        : "Permintaan gagal (" + res.status + ").",
    ), { status: res.status });
  return data;
}
function runChatOperation(life, operation) {
  // Acquire synchronously; a late completion must never unlock a reopened workspace.
  return withChatLock(flag => { if (life === workspaceLife) locked(flag); }, operation);
}
async function chatRequest(scope, path, body, deadline, extra = {}) {
  requireChatScope(scope);
  const { life, endpoint, token } = scope;
  try {
    const data = await postChatRequest(new URL(path, endpoint), {
      method: "POST", headers: apiHeaders(body, token, extra),
      body: body instanceof File ? body : JSON.stringify(body), signal: life.signal,
    }, deadline, workspaceFetch);
    life.signal.throwIfAborted();
    return data;
  } catch (error) {
    if (error.kind === "disconnected" && life === workspaceLife) backendUnavailable();
    throw error;
  }
}
async function upload(files) {
  const chat = current();
  if (busy || !canQueryLive() || !files.length) return;
  const scope = chatScope(chat);
  const { life } = scope;
  const opener = document.activeElement;
  const view = activeView;
  ++libraryRevision;
  const result = await runChatOperation(life, async () => {
    const batch = await runUploadBatch(files, (file, index) => {
      if (life !== workspaceLife) throw new ChatRequestError("inactive");
      setStatus("Memproses berkas " + (index + 1) + " dari " + files.length + "…");
      if (activeView === "berkas") $("collection-status").textContent = $("status").textContent;
      if (file.size > 8 * 1024 * 1024) throw Error("Ukuran berkas melebihi 8 MiB.");
      return chatRequest(scope, "uploads", file, UPLOAD_TIMEOUT_MS, {
        "Content-Type": "application/octet-stream",
        "X-Filename": encodeURIComponent(file.name),
        "X-Use-Google": "1",
      });
    }, (receipt) => {
      if (life !== workspaceLife) return;
      const previous = chat.docs.find((x) => x.doc === receipt.doc);
      const attachment = { ...receipt, selected: true };
      if (previous) Object.assign(previous, attachment);
      else chat.docs.push(attachment);
      if (chat.title === "Percakapan baru") chat.title = "Percakapan dokumen";
      persist();
      draw();
    });
    if (life !== workspaceLife) return batch;
    if (batch.succeeded) chat.turns.push({ upload: { ready: batch.succeeded, total: files.length } });
    persist();
    return batch;
  });
  if (life !== workspaceLife) return result;
  draw();
  const feedback = uploadFeedback(files.length, result);
  if (result.failures.length) setStatus(feedback);
  $("collection-status").textContent = feedback;
  if (activeView === view && document.activeElement === document.body) {
    if (opener !== document.body && opener?.getClientRects().length) opener.focus();
    else if (activeDrawer() === $("sources")) $("panel-attach").focus();
  }
  return result;
}
const queryStageLabels = new Map(Object.entries({
  received: "Pertanyaan diterima…",
  readiness: "Memeriksa koneksi layanan…",
  attachments: "Memeriksa lampiran…",
  routing: "Memahami pertanyaan…",
  retrieval: "Mencari bagian yang relevan…",
  citation: "Membuka kutipan…",
  table: "Memeriksa tabel…",
  visual: "Memeriksa gambar…",
  reading: "Membaca bagian dokumen…",
  calculation: "Menghitung dari tabel…",
  comparison: "Membandingkan angka…",
  chart: "Menyiapkan grafik…",
  synthesis: "Menyusun jawaban…",
  checking_sources: "Memeriksa rujukan…",
}));
function watchQuery(scope, id, show) {
  const lifetime = new AbortController();
  const active = AbortSignal.any([scope.life.signal, lifetime.signal]);
  let timer;
  const schedule = (delay) => { timer = setTimeout(read, delay); };
  const read = async () => {
    if (active.aborted) return;
    try {
      requireChatScope(scope);
      const body = { request_id: id };
      const res = await fetchApi(new URL("uploads/progress", scope.endpoint), {
        method: "POST", headers: apiHeaders(body, scope.token), body: JSON.stringify(body), signal: active,
      });
      if (!res.ok) throw Error();
      const { stage } = await res.json();
      if (active.aborted) return;
      show(queryStageLabels.get(stage) || "Menunggu jawaban…");
      schedule(850);
    } catch {
      // Older servers and temporary status failures must not interrupt or retry an ask.
      if (!active.aborted) show("Menunggu jawaban…");
    }
  };
  schedule(250);
  return () => { clearTimeout(timer); lifetime.abort(); };
}
function setThinking(active, text = "", question = "") {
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
async function submit(q) {
  const c = current();
  if (busy || !q.trim() || !canAsk()) return;
  const docs = c.docs.filter((d) => d.selected).map((d) => d.doc);
  const previous = c.turns.findLast(turn => Array.isArray(turn.sourceDocs));
  const sameSources = previous?.sourceDocs.length === docs.length && previous.sourceDocs.every(doc => docs.includes(doc));
  const sharePrevious = sameSources && previous.sourceGoogle;
  askFailures.delete(c.token);
  showConnection();
  const scope = chatScope(c);
  const { life } = scope;
  rememberDraft(c, $("question").value);
  try {
    await runChatOperation(life, async () => {
      setThinking(true, "Mengirim pertanyaan…", q);
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join("");
      const stop = watchQuery(scope, id, label => {
        if (current() === c && life === workspaceLife) $("thinking-text").textContent = label;
      });
      const res = await chatRequest(scope, "uploads/ask", {
        request_id: id,
        question: q,
        previous: sharePrevious ? c.previousUpload : "",
        previous_answer: sharePrevious ? previous.text?.slice(0, 2800) : undefined,
        documents: docs,
        cloud: true,
        references: sameSources ? restoredReferences(c.references, previous.citations).slice(0, scope.referenceLimit) : [],
      }, ASK_TIMEOUT_MS).finally(stop);
      requireChatScope(scope);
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
        partial: res.partial === true,
        notes: res.notes ?? [],
        citations: uploaded,
        chart: res.chart,
        trace: res.routing,
      });
      c.previousUpload = q;
      c.references = boundedReferences(res.evidence, res.used);
      $("question").value = "";
      rememberDraft(c, "");
    });
  } catch (e) {
    if (life !== workspaceLife || !canAsk()) return;
    const feedback = askRecoveryMessage(e);
    askFailures.set(c.token, feedback);
    drawAttachments();
    showConnection();
    if (activeView === "berkas") $("collection-status").textContent = feedback;
    if (activeDrawer() === $("sources")) $("source-status").textContent = feedback;
    if (activeView === "percakapan" && !activeDrawer() && !preview.open) $("question").focus({ preventScroll: true });
    return;
  } finally {
    if (life === workspaceLife) setThinking(false);
  }
  if (life !== workspaceLife) return;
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
$("question").addEventListener("input", () => {
  if (!canAsk()) return;
  rememberDraft(current(), $("question").value);
  syncSend();
});
$("question").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    submit(e.target.value.trim());
  }
};
function chooseFiles() {
  if (busy || !canQueryLive()) return;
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
    const allowed = canQueryLive() && !busy && !document.querySelector("dialog[open]");
    highlightDrop(type === "dragover" && allowed);
    if (type === "dragover") e.dataTransfer.dropEffect = allowed ? "copy" : "none";
    else if (type === "drop" && allowed) upload([...e.dataTransfer.files]);
  });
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
  if (sidebarOverlay) $("sidebar-toggle").focus({ preventScroll: true });
};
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
  if (!canQueryLive() || $("confirm-delete").open || (narrowLayout.matches && preview.open)) return;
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
  if (busy || !canQueryLive()) return;
  rememberDraft(current(), $("question").value);
  activateChat(index);
  $("question").focus({ preventScroll: true });
}
function startChat(title) {
  if (busy || !canQueryLive()) return;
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
  if (busy || !canQueryLive()) return;
  const index = chats.indexOf(chat);
  const scope = chatScope(chat);
  const { life } = scope;
  const dialog = $("confirm-delete");
  if (index < 0 || dialog.open) return;
  $("delete-description").textContent = "Percakapan “" + chatTitle(chat) + "” beserta lampirannya akan dihapus.";
  dialog.returnValue = "cancel";
  dialog.showModal();
  await new Promise(resolve => dialog.addEventListener("close", resolve, { once: true }));
  if (dialog.returnValue !== "delete") return;
  if (busy || !canQueryLive() || life !== workspaceLife || chats.indexOf(chat) !== index) return;
  const openThread = current();
  if (openThread === chat) closeDocument(false, true);
  ++libraryRevision;
  locked(true);
  try {
    // The server may have accepted an upload even if its receipt never arrived.
    await api("uploads/clear", {}, scope);
    rememberDraft(chat, "");
    askFailures.delete(chat.token);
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
    if (life !== workspaceLife) return;
    locked(false, error.message);
    if (activeView === "berkas") $("collection-status").textContent = error.message;
  }
}
$("delete").onclick = () => deleteChat(current());
$("suggest").onclick = $("document-start").onclick = (event) => {
  const question = event.target.closest("button[data-question]")?.dataset.question;
  if (question && !busy && canQueryLive()) {
    $("question").value = question;
    rememberDraft(current(), question);
    syncSend();
    $("question").focus();
  }
};
const viewTitles = { percakapan: "Ruang analisis", berkas: "Berkas percakapan" };
const chatShell = document.querySelector(".chat-shell");
const workspaceContent = document.querySelector(".workspace-content");
const chatMain = document.querySelector(".chat-main");
const narrowLayout = matchMedia("(width < 1024px)");
const compactDesktop = matchMedia("(1024px <= width < 1380px)");
let activeView, libraryRevision = 0, previewRevision = 0;
let sidebarCollapsed = false, sidebarOverlay = false, rightPane = "sources", previewOpen = false, previewAbort;
let reparentingPreview = false;

function drawCollection() {
  const chat = current();
  $("collection-scope").textContent = chatTitle(chat) + " · " + $("active-deployment").textContent;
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
  if (!canQueryLive() || busy) return;
  const revision = ++libraryRevision;
  const chat = current();
  try {
    const files = await api("uploads/library", {}, chatScope(chat));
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
  let figureScroll;

  function clearVisuals() {
    figureScroll?.abort();
    figureScroll = undefined;
    for (const picture of visuals) picture.dispose();
    visuals = [];
  }

  function revealCitedFigure(figure) {
    figure.classList.add("cited-pdf-figure");
    const controller = new AbortController();
    figureScroll = controller;
    const { signal } = controller;
    const reveal = () => {
      if (!signal.aborted && body.contains(figure)) {
        figure.scrollIntoView({ block: "start", inline: "nearest" });
      }
    };
    reveal();
    // Late-loading images can shift the figure. Stop following once the reader takes over.
    let frame;
    const realign = ({ target: image }) => {
      if (image.tagName !== "IMG" || !(figure.contains(image) ||
        (figure.compareDocumentPosition(image) & Node.DOCUMENT_POSITION_PRECEDING))) return;
      if (frame != null) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        reveal();
      });
    };
    for (const type of ["load", "error"]) body.addEventListener(type, realign, { signal, capture: true });
    for (const type of ["wheel", "pointerdown", "touchstart", "keydown"]) {
      body.addEventListener(type, () => controller.abort(), { signal, passive: true });
    }
    signal.addEventListener("abort", () => {
      if (frame != null) cancelAnimationFrame(frame);
    }, { once: true });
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

  function showPdfPage(part, citedPart) {
    const metadata = citedPart?.metadata;
    const citedAsset = metadata?.page === part.page ? metadata?.asset : undefined;
    let citedFigure;
    const trackFigure = (dest, figure) => {
      if (citedAsset && dest === citedAsset && figure) citedFigure ??= figure;
      return figure;
    };
    if (part.rotation) body.append(node("p", "Rotasi pada PDF asli " + part.rotation + "°", "reader-grid-title"));
    if (!part.body.trim()) {
      body.append(node("p", "Belum ada teks atau visual yang terbaca pada halaman ini.", "reader-empty"));
      return;
    }
    function appendPageText(text) {
      const section = markdownDocument(text, {
        tableLabel: "Tabel pada " + part.location,
        image: (alt, dest) => trackFigure(dest, renderMarkdownAsset(alt, dest, part)),
      });
      section.classList.add("pdf-markdown");
      body.append(section);
    }
    const pattern = /^!\[[^\r\n\]]*\]\((assets\/halaman-\d+-\d+\.png)\)\s*$/gm;
    let start = 0;
    for (const match of part.body.matchAll(pattern)) {
      const asset = assets.get(match[1]);
      if (!asset?.visual || asset.metadata.page !== part.page) continue;
      const section = part.body.slice(start, match.index).trim();
      if (section) appendPageText(section);
      const picture = previewPicture(asset.visual, signal => loadVisual(asset, signal));
      visuals.push(picture);
      body.append(trackFigure(match[1], picture.figure));
      start = match.index + match[0].length;
    }
    const tail = part.body.slice(start).trim();
    if (tail) appendPageText(tail);
    return citedFigure;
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
    let citedFigure;
    if (part.pdfPage) citedFigure = showPdfPage(part, citedPart);
    else if (grid && !isMarkdown(data.name)) {
      if (grid.title) body.append(node("p", grid.title, "reader-grid-title"));
      body.append(sheetDocument(grid, locationName(part.location)));
    } else if (hasMarkdown(data.name, part)) {
      body.append(markdownDocument(part.body, {
        image: (alt, dest) => renderMarkdownAsset(alt, dest, part),
      }));
    } else body.append(documentText(part.body));
    body.scrollTop = 0;
    if (citedFigure) revealCitedFigure(citedFigure);
    else if (part.pdfPage && citedPart) {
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
  if (!canQueryLive()) return;
  const scope = chatScope(chat);
  previewAbort?.abort();
  const controller = new AbortController();
  previewAbort = controller;
  const revision = ++previewRevision;
  previewOpen = true;
  const active = () => canQueryLive() && previewOpen && revision === previewRevision && chat === current();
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
    const data = await api("uploads/read", { doc: file.doc }, scope, false, controller.signal);
    if (!active()) return;
    const imageType = /\.png$/i.test(data.name) ? "image/png" : /\.jpe?g$/i.test(data.name) ? "image/jpeg" : "";
    let pictureBlob;
    const picture = data.has_original && imageType ? previewPicture({ mime: imageType, label: "Gambar asli", alt: data.name }, async signal => {
      pictureBlob = await api("uploads/original", { doc: file.doc }, scope, true, signal);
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
      ({ ordinal, source_key }, signal) => fetchVisualBlob(file.doc, ordinal, source_key, signal, scope));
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
        if (!active()) return;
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
          const zip = await api("uploads/markdown", { doc: file.doc, page }, scope, true);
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
      if (!active()) return;
      download.disabled = true;
      $("preview-download-status").textContent = "";
      try {
        const blob = pictureBlob ?? await api("uploads/original", { doc: file.doc }, scope, true);
        if (active()) downloadBlob(blob, data.name);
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
  if (!canQueryLive()) return;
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
  refreshLibrary();
}

function openChat() {
  if (activeView !== "percakapan") {
    history.pushState(null, "", "#percakapan");
    showView("percakapan");
  }
}

narrowLayout.addEventListener("change", () => {
  if (!canQueryLive()) return;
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

// No history, draft, or document token is read until both checks have passed.
// A code belongs only to the origin whose public status requested it.
const gate = $("engine-gate"), retry = $("gate-retry"), code = $("code");
const offlineMessage = "Percakapan dan berkas tersedia saat Gemini terhubung.";
const deploymentNames = { laptop: "Laptop utama", vps: "VPS", local: "Server situs ini" };
let target, standby;
const outages = new Set();
const outageKey = "spektrum-chat-v1-provider-outage";
function recordOutage(origin) {
  outages.add(origin);
  try { sessionStorage.setItem(outageKey + ":" + origin, "1"); } catch {}
}
function needsProviderProbe(origin) {
  if (outages.has(origin)) return true;
  try { return sessionStorage.getItem(outageKey + ":" + origin) === "1" || sessionStorage.getItem(outageKey) === origin; } catch { return false; }
}
function clearOutage(origin) {
  outages.delete(origin);
  try {
    sessionStorage.removeItem(outageKey + ":" + origin);
    if (sessionStorage.getItem(outageKey) === origin) sessionStorage.removeItem(outageKey);
  } catch {}
}
function gateState(message = offlineMessage, checking = false) {
  $("gate-message").textContent = target ? `${deploymentNames[target.role]} (${target.base.origin}): ${message}` : message;
  retry.disabled = checking;
  code.disabled = checking;
  retry.textContent = checking ? "Memeriksa…" : "Periksa kembali";
}
function closeWorkspace(message = offlineMessage) {
  const life = workspaceLife;
  workspaceLife = undefined;
  base = standby = undefined;
  activeHistoryReferenceLimit = undefined;
  accessToken = "";
  $("active-deployment").textContent = "";
  probe?.abort(); probe = undefined;
  life?.abort();
  ++libraryRevision;
  chatShell.hidden = chatShell.inert = document.querySelector(".skip-link").hidden = true;
  gate.hidden = false;
  if (life) {
    $("pending-turn").hidden = true;
    $("thinking-text").textContent = "";
    $("pending-user").textContent = "";
    if ($("confirm-delete").open) $("confirm-delete").close("cancel");
    closeDocument(false, true);
    panel(false); showThreads(false);
    for (const chart of mountedCharts) chart.destroy();
    for (const visual of mountedVisuals) visual.dispose();
    mountedCharts.clear(); mountedVisuals.clear(); visualCache.clear();
    for (const id of ["messages", "library", "threads", "file-groups", "preview-body"]) $(id).replaceChildren();
    $("question").value = "";
    $("gate-title").focus({ preventScroll: true });
  }
  document.title = "Ruang analisis · Spektrum";
  gateState(message);
}
// Only restart discovery. Never pass request options, a chat token, a file or a
// question into failover. Closing first invalidates every outstanding chat scope.
function backendUnavailable() {
  const fallback = standby;
  closeWorkspace();
  if (fallback) void discoverConnection(false, [fallback]);
}
async function workspaceFetch(url, options) {
  const life = workspaceLife;
  if (!life || !base || new URL(url).origin !== base.origin) throw Error("Ruang analisis belum aktif.");
  const signal = options.signal ? AbortSignal.any([options.signal, life.signal]) : life.signal;
  try {
    const res = await fetchApi(url, { ...options, signal });
    signal.throwIfAborted();
    if (res.status === 503) {
      // Lock on headers, even if a failed response body stalls. A fresh probe
      // is inexpensive on explicit retry and also covers older, untyped 503s.
      recordOutage(base.origin);
      backendUnavailable();
    } else if (res.status === 504 || (res.status === 502 && !/^application\/json\b/i.test(res.headers.get("Content-Type") || ""))) {
      // Proxies commonly return HTML/plain-text 502. The API's JSON 502 is a
      // bad generated answer, not evidence that the deployment disappeared.
      backendUnavailable();
    } else if (res.status === 401 || res.status === 403) {
      code.value = "";
      code.setAttribute("aria-invalid", "true");
      closeWorkspace(codeOrigin ? "Akses ditolak. Periksa kode akses, lalu coba kembali." : "Layanan menolak akses.");
    }
    return res;
  } catch (error) {
    if (life === workspaceLife && !signal.aborted) backendUnavailable();
    throw error;
  }
}
function accessSettings(origin) {
  if (codeOrigin !== origin) { code.value = ""; code.removeAttribute("aria-invalid"); }
  codeOrigin = origin;
  $("code-label").hidden = !origin;
  $("code-help").textContent = origin ? "Gunakan kode dari pengelola layanan " + origin + "." : "";
}
const boundedSignal = (attempt, ms) => AbortSignal.any([attempt.signal, AbortSignal.timeout(ms)]);
async function probeCandidate(candidate, attempt, focus) {
  const { base: url, role } = candidate;
  const signal = boundedSignal(attempt, 5_000);
  const response = await fetchApi(new URL("status", url), { cache: "no-store", signal });
  if (!response.ok) throw Error();
  const s = await response.json();
  signal.throwIfAborted();
  if (typeof s?.engine !== "string" || !s.engine.trim() || typeof s.requiresCode !== "boolean" ||
      s.model !== true || s.indexed !== true || s.uploads !== true) throw Error();
  // A gateway declaration is meaningful only at the URL explicitly configured
  // for that role. The fallback never prompts for, or receives, a browser code.
  if (role === "vps" ? s.requiresCode || s.accessMode !== "gateway" :
      !s.requiresCode && url.origin !== location.origin) throw Error();
  accessSettings(s.requiresCode ? url.origin : undefined);
  const token = s.requiresCode ? code.value.trim() : "";
  if (s.requiresCode && !token) {
    gateState("Masukkan kode akses untuk membuka ruang analisis.");
    if (focus) code.focus();
    return null;
  }
  const verify = needsProviderProbe(url.origin);
  const readySignal = boundedSignal(attempt, 15_000);
  const ready = await fetchApi(new URL(verify ? "ready?probe=true" : "ready", url), {
    cache: "no-store", signal: readySignal, method: "POST", headers: token ? { Authorization: "Bearer " + token } : {},
  });
  readySignal.throwIfAborted();
  if (s.requiresCode && (ready.status === 401 || ready.status === 403)) {
    code.setAttribute("aria-invalid", "true");
    gateState("Kode akses ditolak. Periksa kode dari pengelola layanan.");
    code.focus(); return null;
  }
  if (!ready.ok) {
    if (ready.status === 503) recordOutage(url.origin);
    throw Error();
  }
  const result = await ready.json();
  readySignal.throwIfAborted();
  if (result?.ready !== true || typeof result.probed !== "boolean" || (verify && !result.probed)) throw Error();
  if (verify) clearOutage(url.origin);
  return { token, referenceLimit: historyReferenceLimit(s) };
}
async function discoverConnection(focus = false, candidates) {
  if (probe || workspaceLife) return;
  if (navigator.onLine === false) return closeWorkspace("Perangkat sedang offline. Sambungkan kembali untuk membuka ruang analisis.");
  const attempt = new AbortController();
  probe = attempt;
  target = undefined;
  gateState("Memeriksa koneksi ke Gemini…", true);
  try {
    if (!candidates) {
      const signal = boundedSignal(attempt, 5_000);
      const config = await fetch("./live-config.json", { cache: "no-store", signal, redirect: "error" });
      if (!config.ok) throw Error();
      candidates = apiCandidatesFor(await config.json(), location.href);
      signal.throwIfAborted();
    }
    for (const candidate of candidates) {
      attempt.signal.throwIfAborted();
      target = candidate;
      if (candidate.role === "vps" || codeOrigin !== candidate.base.origin) accessSettings(undefined);
      gateState("Memeriksa koneksi ke Gemini…", true);
      let verified;
      try { verified = await probeCandidate(candidate, attempt, focus); }
      catch { attempt.signal.throwIfAborted(); continue; }
      attempt.signal.throwIfAborted();
      if (!verified) return; // Healthy primary needs a code; don't jump to the fallback.
      base = candidate.base;
      standby = candidate.role === "vps" ? undefined : candidates.find(c => c.role === "vps");
      accessToken = verified.token;
      activeHistoryReferenceLimit = verified.referenceLimit;
      workspaceLife = new AbortController();
      code.removeAttribute("aria-invalid");
      restoreSession(base.href);
      $("active-deployment").textContent = `Layanan aktif: ${deploymentNames[candidate.role]}.`;
      $("question").value = drafts.get(current().token) ?? "";
      chatShell.hidden = chatShell.inert = document.querySelector(".skip-link").hidden = false;
      gate.hidden = true;
      $("source-settings").hidden = !accessToken;
      $("collection-status").textContent = "";
      locked(false); mountReader(); syncSidebar(); syncRightPaneTabs();
      showView(location.hash.slice(1), focus);
      draw();
      if (activeView !== "berkas") refreshLibrary();
      return;
    }
    throw Error();
  } catch {
    if (probe === attempt) { accessSettings(undefined); closeWorkspace(); }
  } finally {
    if (probe === attempt) probe = undefined;
  }
}
// Inert and hidden protect keyboard/pointer navigation. Also reject synthetic
// workspace events and late picker events while locked (including boot).
for (const type of ["click", "input", "change", "submit"]) document.addEventListener(type, event => {
  if (!canQueryLive() && !gate.contains(event.target)) {
    event.preventDefault(); event.stopImmediatePropagation();
  }
}, true);
$("gate-form").onsubmit = event => { event.preventDefault(); discoverConnection(true); };
code.oninput = () => code.removeAttribute("aria-invalid");
$("source-settings").onclick = () => {
  if (!canQueryLive() || busy) return;
  closeWorkspace("Periksa kode akses untuk membuka ruang analisis kembali.");
  code.focus();
};
window.addEventListener("offline", () => closeWorkspace("Perangkat sedang offline. Sambungkan kembali untuk membuka ruang analisis."));
window.addEventListener("pagehide", () => closeWorkspace());
window.addEventListener("pageshow", event => { if (event.persisted) discoverConnection(); });
discoverConnection();
