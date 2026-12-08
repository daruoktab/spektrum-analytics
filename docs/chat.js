import { catalog, fmt, metrics } from "./lib/catalog.js";
import { localPlan } from "./lib/planner.js";
import { answer } from "./lib/analysis.js";
import { parseArpuRequest, previewArpu, qualifyArpuFollowup } from "./lib/arpu-answer.js";
import { initArpuChart, readPublicArpu } from "./lib/arpu-chart.js";
const $ = (id) => document.getElementById(id);
function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
const get = async (name) => (await fetch("./data/" + name + ".json")).json();
const key = "spektrum-chat-v1";
function fresh() {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
  return {
    token,
    title: "Percakapan baru",
    docs: [],
    turns: [],
    mode: "corpus",
    cloud: false,
    scope: {
      ticker: "TLKM",
      year: 2025,
      metric: "revenue",
      intent: "overview",
    },
    trail: {},
    previous: "",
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
let db,
  base,
  status = {},
  busy = false,
  hosted = false;
function persist() {
  try {
    sessionStorage.setItem(key, JSON.stringify({ chats, active }));
  } catch {
    $("status").textContent =
      "Riwayat terlalu besar untuk disimpan di tab ini.";
  }
}
function panel(open) {
  $("sources").hidden = !open;
  $("sources-toggle").setAttribute("aria-expanded", String(open));
}
function showThreads(open) {
  $("sidebar").classList.toggle("open", open);
  $("nav-toggle").setAttribute("aria-expanded", String(open));
}
function draw() {
  const chat = current();
  $("heading").textContent = chat.title;
  $("welcome").hidden = chat.turns.length > 0;
  $("mode").value = chat.mode;
  $("cloud").checked = chat.cloud;
  $("count").textContent = chat.docs.length;
  $("threads").replaceChildren(
    ...chats.map((c, i) => {
      const b = node(
        "button",
        c.title,
        "thread" + (i === active ? " active" : ""),
      );
      b.onclick = () => {
        if (!busy) {
          active = i;
          showThreads(false);
          $("status").textContent = "";
          persist();
          draw();
        }
      };
      return b;
    }),
  );
  $("library").replaceChildren(
    ...chat.docs.map((d) => {
      const label = node("label");
      const check = node("input");
      check.type = "checkbox";
      check.checked = d.selected;
      check.disabled = busy;
      check.onchange = () => {
        d.selected = check.checked;
        persist();
        draw();
      };
      label.append(
        check,
        document.createTextNode(" " + d.name + " · " + d.chunks + " potongan"),
      );
      return label;
    }),
  );
  $("attached").textContent =
    chat.mode !== "corpus"
      ? chat.docs
          .filter((d) => d.selected)
          .map((d) => d.name)
          .join(" · ")
      : "";
  $("messages").replaceChildren(...chat.turns.map(render));
  $("scroll").scrollTop = $("scroll").scrollHeight;
}
function details(title) {
  const d = node("details");
  d.append(node("summary", title));
  return d;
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
    if (prose.length)
      content.append(node("p", prose.join("\n"), "answer-text"));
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
function render(turn) {
  const block = node("article", null, "turn " + turn.role);
  if (turn.role === "user") {
    block.textContent = turn.text;
    return block;
  }
  block.append(
    node("div", "Spektrum", "answer-label"),
    documentText(turn.text),
  );
  if (turn.items?.length) {
    const table = node("table");
    for (const row of turn.items) {
      const tr = node("tr");
      row.forEach((v) => tr.append(node("td", v)));
      table.append(tr);
    }
    block.append(table);
  }
  for (const note of turn.notes ?? []) block.append(node("p", note));
  for (const c of turn.citations ?? []) {
    const d = details(c.title);
    d.append(documentText(c.body));
    if (c.url) {
      const link = node("a", "Buka sumber");
      link.href = c.url;
      link.target = "_blank";
      link.rel = "noreferrer";
      d.append(link);
    }
    block.append(d);
  }
  if (turn.trace) {
    const d = details("Lihat operasi dan kueri");
    d.append(node("pre", JSON.stringify(turn.trace, null, 2)));
    block.append(d);
  }
  return block;
}
function locked(flag, note = "") {
  busy = flag;
  $("status").textContent = note;
  for (const id of [
    "new",
    "send",
    "attach",
    "question",
    "mode",
    "cloud",
    "delete",
    "files",
    "code",
    "panel-attach",
  ])
    $(id).disabled = flag;
  $("composer").setAttribute("aria-busy", String(flag));
  $("ask-analytics").disabled = flag;
  $("ask-arpu").disabled = flag;
  $("ask-case").disabled = flag;
  updateArchiveControls();
}
async function api(path, body, extra = {}) {
  const headers = { "X-Chat-Token": current().token, ...extra };
  if ($("code").value) headers.Authorization = "Bearer " + $("code").value;
  if (!(body instanceof File)) headers["Content-Type"] = "application/json";
  const res = await fetch(new URL(path, base), {
    method: "POST",
    headers,
    body: body instanceof File ? body : JSON.stringify(body),
  });
  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok)
    throw Error(
      typeof data.detail === "string"
        ? data.detail
        : "Permintaan gagal (" + res.status + ").",
    );
  return data;
}
async function upload(files, { archive = false } = {}) {
  if (busy || !files.length) return;
  if (!base) {
    $("status").textContent =
      "Unggahan tersedia saat backend FastAPI terhubung. Pratinjau ini memakai laporan publik.";
    return;
  }
  const chat = current();
  locked(true);
  const failures = [];
  let succeeded = 0;
  for (const file of files) {
    const name = archive ? file.entry.file : file.name;
    try {
      $("status").textContent = "Memproses " + name + "…";
      let f = file;
      if (archive) {
        const res = await fetch(file.path);
        if (!res.ok) throw Error("Berkas tidak dapat diambil (" + res.status + ").");
        f = new File([await res.blob()], name);
      }
      if (f.size > 8 * 1024 * 1024) throw Error(f.name + " melebihi 8 MiB.");
      const d = await api("uploads", f, {
        "Content-Type": "application/octet-stream",
        "X-Filename": encodeURIComponent(f.name),
        "X-Use-Google": (archive ? file.entry.image : chat.cloud) ? "1" : "0",
      });
      const previous = chat.docs.find((x) => x.doc === d.doc);
      if (previous) Object.assign(previous, d, { selected: true });
      else chat.docs.push({ ...d, selected: true });
      chat.mode = "upload";
      if (!archive && !chat.turns.length) chat.title = f.name;
      chat.turns.push({
        role: "assistant",
        text: f.name + " siap ditelusuri.",
        notes: [d.chunks + " potongan · " + d.model, ...(d.warnings ?? [])],
      });
      succeeded++;
      persist();
      draw();
    } catch (e) {
      failures.push(name + " — " + e.message);
      if (!archive) break;
    }
  }
  const summary = archive ? succeeded + " dari " + files.length + " dokumen siap ditelusuri." : "";
  locked(false, [summary, ...failures].filter(Boolean).join(" "));
  $("files").value = "";
  draw();
  return { succeeded, failures };
}
async function submit(q) {
  if (busy || !q.trim() || !db) return;
  const c = current();
  const docs = c.docs.filter((d) => d.selected).map((d) => d.doc);
  if (c.mode !== "corpus" && !docs.length) {
    panel(true);
    $("status").textContent = "Lampirkan atau pilih dokumen terlebih dahulu.";
    return;
  }
  if (!c.turns.length) c.title = q.slice(0, 65);
  const previous = c.previous;
  if (parseArpuRequest(previous)?.supported) c.previous = "";
  c.turns.push({ role: "user", text: q });
  $("question").value = "";
  draw();
  locked(true, "Menelusuri sumber…");
  try {
    if (c.mode !== "corpus") {
      const res = await api("uploads/ask", {
        question: q,
        previous: c.previousUpload,
        documents: docs,
        cloud: c.cloud,
        references: c.references ?? [],
        ...(c.mode === "both"
          ? {
              corpus: {
                question: q,
                context: c.scope,
                previousQuestion: c.previous,
                trail: c.trail,
                preview_plan: localPlan(q, c.scope, db, true),
              },
            }
          : {}),
      });
      const uploaded = res.evidence.map((e) => ({
        title:
          "[" +
          e.id +
          "] " +
          e.name +
          " · " +
          e.location +
          " · " +
          e.method +
          (res.used.includes(e.id) ? " · dirujuk" : ""),
        body: e.body,
      }));
      c.turns.push({
        role: "assistant",
        text: res.text,
        items: res.fiscal?.items,
        notes: res.fiscal ? [res.fiscal.text] : [],
        citations: [...uploaded, ...(res.fiscal?.citations ?? [])],
        trace: res.fiscal?.trace,
      });
      if (res.plan) {
        c.scope = res.plan;
        c.trail = { excel: res.plan, pages: [] };
        c.previous = q;
      }
      c.previousUpload = q;
      c.references = res.evidence
        .filter((e) => Number.isInteger(e.ordinal))
        .map(({ doc, ordinal }) => ({ doc, ordinal }));
    } else {
      const qualified = qualifyArpuFollowup(q, previous);
      const arpu = parseArpuRequest(qualified);
      const preview = localPlan(q, c.scope, db, Boolean(base));
      let plan = preview,
        result,
        trace;
      if (base && (arpu || !hosted || $("code").value)) {
        const res = await api("ask", {
          question: q,
          context: c.scope,
          previousQuestion: previous,
          trail: c.trail,
          preview_plan: preview,
        });
        plan = res.plan;
        result = res.result;
        trace = { routing: res.routing, plan, queries: res.trace };
        c.trail = res.trail ?? {};
      } else if (arpu) {
        result = await previewArpu(arpu, readPublicArpu);
        trace = { routing: { source: "public_snapshot", series: "ARPU mobile Telkomsel" } };
        if (result.citations.length) {
          const { file, page } = result.citations[0];
          c.trail = { ...c.trail, pages: [{ ticker: "TLKM", file, page }] };
        }
      } else result = answer(preview, db, q);
      const citations = result.citations.map((s) => ({
        ...s,
        url: status.files?.includes(s.file)
          ? new URL("./evidence/" + encodeURIComponent(s.file), location.href)
              .href + (s.page ? "#page=" + s.page : "")
          : s.url,
      }));
      c.turns.push({ role: "assistant", ...result, citations, trace });
      if (arpu?.supported && citations.length) c.previous = qualified;
      else if (!arpu && plan.intent !== "unknown") {
        c.scope = plan;
        c.previous = q;
      }
    }
    locked(false);
  } catch (e) {
    c.turns.push({ role: "assistant", text: e.message });
    locked(false);
  }
  persist();
  draw();
  $("question").focus();
}
$("composer").onsubmit = (e) => {
  e.preventDefault();
  submit($("question").value.trim());
};
$("question").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    submit(e.target.value.trim());
  }
};
$("attach").onclick = () => {
  if (!base) {
    $("status").textContent =
      "Hubungkan backend FastAPI untuk mengunggah file.";
    return;
  }
  panel(true);
  $("files").click();
};
$("panel-attach").onclick = $("attach").onclick;
$("files").onchange = (e) => upload([...e.target.files]);
for (const type of ["dragover", "drop", "dragleave"])
  document.body.addEventListener(type, (e) => {
    e.preventDefault();
    $("composer").classList.toggle("drop", type === "dragover");
    if (type === "drop") upload([...e.dataTransfer.files]);
  });
$("mode").onchange = (e) => {
  current().mode = e.target.value;
  persist();
  draw();
};
$("cloud").onchange = (e) => {
  current().cloud = e.target.checked;
  persist();
};
$("sources-toggle").onclick = () => panel($("sources").hidden);
$("close").onclick = () => panel(false);
$("nav-toggle").onclick = () =>
  showThreads(!$("sidebar").classList.contains("open"));
function startChat(title) {
  const chat = fresh();
  if (title) chat.title = title;
  chats.unshift(chat);
  active = 0;
  showThreads(false);
  $("status").textContent = "";
  persist();
  draw();
}
$("new").onclick = () => startChat();
$("delete").onclick = async () => {
  if (busy || !confirm("Hapus percakapan ini beserta semua lampirannya?"))
    return;
  locked(true);
  try {
    if (current().docs.length) await api("uploads/clear", {});
    chats.splice(active, 1);
    if (!chats.length) chats.push(fresh());
    active = 0;
    locked(false);
    persist();
    draw();
  } catch (e) {
    locked(false, e.message);
  }
};
$("suggest").onclick = (e) => {
  if (e.target.tagName === "BUTTON") submit(e.target.textContent);
};
function draftQuestion(question) {
  current().mode = "corpus";
  persist();
  draw();
  location.hash = "percakapan";
  $("question").value = question;
  $("question").focus({ preventScroll: true });
}
const archiveChoices = [];
const archiveLimit = 8;
let archiveReady = false;
function updateArchiveControls() {
  if (!archiveReady) return;
  const allowImages = $("archive-cloud").checked;
  for (const { check, entry } of archiveChoices) {
    if (entry.image && !allowImages) check.checked = false;
    check.disabled = busy || (entry.image && !allowImages);
  }
  const chosen = archiveChoices.filter(({ check }) => check.checked).length;
  $("archive-chat").disabled = busy || !base || !chosen;
  if (base && !busy)
    $("archive-status").textContent = chosen + " dari " + archiveLimit + " pilihan terisi.";
}
async function initArchive() {
  const entries = await get("telkom-library");
  const groups = new Map();
  for (const entry of entries) {
    if (!groups.has(entry.group)) {
      const group = node("details", null, "archive-group");
      group.open = entry.group === "Ekstrak sumber publik";
      const items = node("ul");
      const size = entries.filter((item) => item.group === entry.group).length;
      group.append(node("summary", entry.group + " (" + size + ")"), items);
      $("archive-files").append(group);
      groups.set(entry.group, items);
    }
    const local = entry.path || (status.files?.includes(entry.file)
      ? "./evidence/" + encodeURIComponent(entry.file)
      : "");
    const path = local && base && !entry.referenceOnly ? local : "";
    const item = node("li", null, "archive-file");
    const title = node(path ? "label" : "strong", null, "archive-file-title");
    if (path) {
      const check = node("input");
      check.type = "checkbox";
      check.checked = Boolean(entry.default && !entry.image &&
        archiveChoices.filter((choice) => choice.check.checked).length < 3);
      check.onchange = () => {
        const tooMany = archiveChoices.filter((choice) => choice.check.checked).length > archiveLimit;
        if (tooMany) check.checked = false;
        updateArchiveControls();
        if (tooMany) $("archive-status").textContent = "Maksimal delapan dokumen per percakapan.";
      };
      title.append(check);
      archiveChoices.push({ check, path, entry });
    }
    title.append(entry.title);
    item.append(title, node("p", entry.description));
    if (local || entry.url) {
      const format = entry.file.split(".").at(-1).toUpperCase();
      const link = node("a", local ? "Unduh " + format + " ↓" : "Buka sumber penerbit ↗", "text-link");
      link.href = local || entry.url;
      link.setAttribute("aria-label", link.textContent + " — " + entry.title);
      if (local) link.download = entry.file;
      else {
        link.target = "_blank";
        link.rel = "noreferrer";
      }
      item.append(link);
    }
    if (local && entry.url) {
      const link = node("a", "Sumber penerbit ↗", "text-link");
      link.href = entry.url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.setAttribute("aria-label", "Sumber penerbit — " + entry.title);
      item.append(link);
    }
    groups.get(entry.group).append(item);
  }
  $("archive-cloud-label").hidden = !archiveChoices.some(({ entry }) => entry.image);
  $("archive-cloud").onchange = updateArchiveControls;
  $("archive-chat").onclick = async () => {
    const selected = archiveChoices.filter(({ check }) => check.checked);
    if (busy || !selected.length || selected.length > archiveLimit) return;
    if ((hosted || status.requiresCode) && !$("code").value) {
      location.hash = "percakapan";
      panel(true);
      $("status").textContent = "Masukkan kode interview, lalu mulai chat dari arsip.";
      $("code").focus({ preventScroll: true });
      return;
    }
    startChat("Arsip Telkom");
    location.hash = "percakapan";
    panel(true);
    const result = await upload(selected, { archive: true });
    if (result?.succeeded) $("question").focus({ preventScroll: true });
  };
  archiveReady = true;
  updateArchiveControls();
  if (!base) $("archive-status").textContent = "Hubungkan backend FastAPI untuk memulai chat dengan dokumen.";
}
function initAnalytics() {
  const ticker = $("analytics-ticker");
  const year = $("analytics-year");
  const metric = $("analytics-metric");
  const sourceLink = $("analytics-source");

  for (const t of db.tickers)
    ticker.add(new Option(t + " · " + db.source(t).company, t));
  for (const y of [...db.years].reverse()) year.add(new Option("FY" + y, y));
  for (const [id, label] of Object.entries(metrics))
    metric.add(new Option(label, id));
  ticker.value = "TLKM";

  function update() {
    const f = db.fact(ticker.value, year.value, metric.value);
    $("analytics-value").textContent = fmt(f?.value);
    $("analytics-cell").textContent = f
      ? "Sheet " + f.sheet + " · sel " + f.cell
      : "";
    const source = db.source(ticker.value);
    sourceLink.href = status.files?.includes(source.filename)
      ? "./evidence/" + encodeURIComponent(source.filename)
      : source.url;
    sourceLink.hidden = false;

    const rows = db.years.map((y) => [
      y,
      db.fact(ticker.value, y, metric.value)?.value,
    ]);
    const scale = Math.max(1, ...rows.map(([, value]) => Math.abs(value ?? 0)));
    $("analytics-comparison").replaceChildren(
      ...rows.map(([y, value]) => {
        const row = node("li", null, y === Number(year.value) ? "selected" : "");
        const bar = node("span", null, "analytics-bar");
        bar.setAttribute("aria-hidden", "true");
        bar.style.width = (Math.abs(value ?? 0) / scale) * 100 + "%";
        if (value < 0) bar.classList.add("negative");
        row.append(node("span", "FY" + y + " · " + fmt(value)), bar);
        return row;
      }),
    );
  }
  for (const select of [ticker, year, metric]) select.onchange = update;
  $("ask-analytics").onclick = () => {
    const label = metrics[metric.value].toLowerCase();
    draftQuestion(`Berapa ${label} ${ticker.value} tahun ${year.value}?`);
  };
  $("ask-case").onclick = () =>
    draftQuestion("Berapa perubahan pendapatan TLKM dari 2024 ke 2025?");
  update();
  $("ask-analytics").disabled = false;
  $("ask-case").disabled = false;
}
async function boot() {
  const [facts, sources, passages, excerpts, config] = await Promise.all([
    get("financials"),
    get("sources"),
    get("passages"),
    get("public-excerpts"),
    fetch("./live-config.json").then((r) => r.json()),
  ]);
  db = catalog(facts, sources, passages);
  db.excerpts = excerpts;
  if (config.endpoint) {
    const endpoint = new URL(config.endpoint);
    if (endpoint.protocol !== "https:") throw Error("Endpoint harus HTTPS.");
    base = new URL("./", endpoint);
    hosted = true;
  } else {
    try {
      status = await (await fetch("./api/status")).json();
      if (status.engine) base = new URL("./api/", location.href);
    } catch {}
  }
  $("code-label").hidden = !(hosted || status.requiresCode);
  $("connection").textContent = base
    ? "FastAPI · SurrealDB embedded"
    : "Pratinjau GitHub Pages · laporan publik";
  initArchive().catch(() => {
    $("archive-status").textContent = "Arsip Telkom gagal dimuat.";
  });
  initAnalytics();
  initArpuChart({
    queryLive: base ? range => api("timeseries", range) : null,
    localFiles: status.files,
  });
  $("ask-arpu").onclick = () => {
    const year = $("arpu-period").value;
    draftQuestion("Bagaimana tren ARPU Telkomsel" + (year === "all" ? "" : " tahun " + year) + "?");
  };
  $("ask-arpu").disabled = false;
  draw();
}
const diagramScreen = $("diagram-screen");
const diagramStage = $("diagram-stage");
if (diagramScreen.showModal) {
  $("diagram-present").addEventListener("click", async (event) => {
    event.preventDefault();
    diagramScreen.showModal();
    if (document.fullscreenEnabled) {
      // Browsers that restrict fullscreen still show the viewport-sized dialog.
      await diagramStage.requestFullscreen().catch(() => {});
    }
  });
  $("diagram-exit").addEventListener("click", () => diagramScreen.close());
  diagramScreen.addEventListener("close", () => {
    if (document.fullscreenElement === diagramStage) document.exitFullscreen();
    $("diagram-present").focus({ preventScroll: true });
  });
  diagramScreen.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && diagramScreen.open) diagramScreen.close();
  });
}
boot().catch((e) => {
  $("status").textContent = e.message;
});
