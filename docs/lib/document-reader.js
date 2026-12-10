function element(tag, text, className) {
  const result = document.createElement(tag);
  if (text != null) result.textContent = text;
  if (className) result.className = className;
  return result;
}

const inline = /\\(?<escaped>[\\`*_[\]{}()#+.!|>~-])|(?<ticks>`+)|(?<marks>\*+|_+)|(?<image>!?)\[(?<label>(?:[^\[\]\n]|\[[^\[\]\n]*\])+)\]\(\s*(?<destination><[^<>\n]+>|(?:[^\s()\\]|\\.|\([^()\s]*\))+)(?:\s+(?:"[^"\n]*"|'[^'\n]*'))?\s*\)|<(?<autolink>(?:https?:\/\/|mailto:)[^<>\s]+)>|\[(?<number>\d+)\]/gi;

function safeLink(value) {
  try {
    const url = new URL(value.replace(/^<|>$/g, ""));
    if (["https:", "http:", "mailto:"].includes(url.protocol)) return url.href;
  } catch {
    // Local paths in an uploaded file have no safe base on this site.
  }
}

function appendText(parent, text) {
  text.split("\n").forEach((line, index) => {
    if (index) parent.append(element("br"));
    if (line) parent.append(line);
  });
}

function codeSpanEnds(text) {
  const previousRuns = new Map();
  const ends = new Map();
  for (const run of text.matchAll(/`+/g)) {
    const width = run[0].length;
    if (previousRuns.has(width)) ends.set(previousRuns.get(width), run.index);
    previousRuns.set(width, run.index);
  }
  return ends;
}

const inlineSpace = /\s/u;
const inlinePunctuation = /[\p{P}\p{S}]/u;
const emphasisTags = [[], ["em"], ["strong"], ["em", "strong"]];
const maxEmphasisOpeners = 8;

// This reader is not a full CommonMark parser. Match runs of one to three marks
// on a rendered line, and bound the number of pending openers. Unmatched marks
// stay literal. Code, escapes, links, and images are opaque to emphasis matching.
function matchEmphasis(openers, marks, before, after) {
  const width = marks.length;
  const beforeSpace = !before || inlineSpace.test(before);
  const afterSpace = !after || inlineSpace.test(after);
  const beforePunct = inlinePunctuation.test(before);
  const afterPunct = inlinePunctuation.test(after);
  const left = !afterSpace && (!afterPunct || beforeSpace || beforePunct);
  const right = !beforeSpace && (!beforePunct || afterSpace || afterPunct);
  const marker = marks[0];
  const canOpen = left && (marker === "*" || !right || beforePunct);
  const canClose = right && (marker === "*" || !left || afterPunct);
  const run = { marker, width, remaining: width, canClose, opens: [], closes: 0 };

  while (canClose && run.remaining) {
    const index = openers.findLastIndex(opener => opener.marker === marker &&
      // Don't accidentally pair ambiguous runs such as the middle ** in *a**b*.
      (!(opener.canClose || canOpen) || (opener.width + width) % 3 !== 0 ||
        (opener.width % 3 === 0 && width % 3 === 0)));
    if (index < 0) break;
    const opener = openers[index];
    const used = Math.min(opener.remaining, run.remaining);
    opener.opens.push(used);
    run.closes += emphasisTags[used].length;
    opener.remaining -= used;
    run.remaining -= used;
    // Any unmatched openers inside this pair cannot close outside it.
    openers.length = index + (opener.remaining ? 1 : 0);
  }
  if (canOpen && run.remaining) {
    if (openers.length === maxEmphasisOpeners) openers.shift();
    openers.push(run);
  }
  return run;
}

function formatInline(parent, text, options) {
  let start = 0;
  let codeEnds;
  const tokens = new RegExp(inline);
  const parts = [];
  const openers = [];
  const addText = value => {
    if (value.includes("\n")) openers.length = 0;
    if (value) parts.push({ text: value });
  };
  let match;
  while ((match = tokens.exec(text))) {
    const [raw] = match;
    const { escaped, ticks, marks, image, label, destination, autolink, number } = match.groups;
    addText(text.slice(start, match.index));
    start = match.index + raw.length;
    if (escaped) addText(escaped);
    else if (ticks) {
      codeEnds ??= codeSpanEnds(text);
      const end = codeEnds.get(match.index);
      if (end == null) addText(ticks);
      else {
        const code = text.slice(start, end).replaceAll("\n", " ");
        parts.push({ node: element("code", code.trim() ? code.replace(/^ (.*) $/, "$1") : code) });
        start = end + ticks.length;
        tokens.lastIndex = start;
      }
    } else if (marks) {
      if (marks.length <= 3) parts.push(matchEmphasis(openers, marks, text[match.index - 1] ?? "", text[start] ?? ""));
      else addText(marks);
    } else if (label || autolink) {
      const linkText = label ?? autolink;
      if (image) {
        const cleanDest = (destination ?? "").replace(/^<|>$/g, "").trim();
        const rendered = typeof options.image === "function"
          ? options.image(linkText, cleanDest, raw)
          : null;
        parts.push({ node: rendered ?? linkText });
      } else {
        const url = safeLink(destination ?? autolink);
        if (url) {
          const link = element("a", linkText);
          link.href = url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          parts.push({ node: link });
        } else parts.push({ node: linkText });
      }
    } else if (number) {
      parts.push({ node: options.citation?.(number, raw) ?? raw });
    }
  }
  addText(text.slice(start));

  const parents = [parent];
  for (const part of parts) {
    if (part.marker) {
      parents.length -= part.closes;
      if (part.remaining) parents.at(-1).append(part.marker.repeat(part.remaining));
      // A run is consumed from the inside out, so emit its outer pair first.
      for (let index = part.opens.length - 1; index >= 0; index--) {
        for (const tag of emphasisTags[part.opens[index]]) {
          const emphasis = element(tag);
          parents.at(-1).append(emphasis);
          parents.push(emphasis);
        }
      }
    } else if (part.text != null) appendText(parents.at(-1), part.text);
    else parents.at(-1).append(part.node);
  }
  return parent;
}

function tableCells(line) {
  return line.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "")
    .split(/(?<!\\)\|/).map(cell => cell.trim().replaceAll("&#124;", "|"));
}

function tableAlignment(line, following) {
  if (!line.includes("|") || !following?.includes("|")) return null;
  const columns = tableCells(following);
  if (columns.length !== tableCells(line).length || !columns.every(cell => /^:?-{3,}:?$/.test(cell))) return null;
  return columns.map(cell => cell.endsWith(":") ? (cell.startsWith(":") ? "center" : "right") : "left");
}

const fence = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const heading = /^ {0,3}(#{1,6})[ \t]+(.*)$/;
const underlined = /^ {0,3}(=+|-+)[ \t]*$/;
const rule = /^ {0,3}(?:(?:\* *){3,}|(?:_ *){3,}|(?:- *){3,})$/;
const quote = /^ {0,3}>[ \t]?/;
const list = /^( {0,3})([-+*]|\d{1,9}[.)])([ \t]+)(.*)$/;
const indent = /^(?: {4}|\t)/;

function startsBlock(line) {
  return fence.test(line) || heading.test(line) || rule.test(line) || quote.test(line) || list.test(line);
}

function paragraphText(lines, preserveLines) {
  return lines.map((line, index) => {
    if (index === lines.length - 1) return line.trim();
    if (/ {2,}$/.test(line)) return line.trim() + "\n";
    if (line.endsWith("\\") && !line.endsWith("\\\\")) return line.slice(0, -1).trim() + "\n";
    return line.trim() + (preserveLines ? "\n" : " ");
  }).join("");
}

function readableParagraphs(paragraph, language) {
  const text = paragraph.textContent;
  if (text.length < 520 || typeof Intl.Segmenter !== "function") return [paragraph];
  let length = 0;
  const runs = Array.from(paragraph.childNodes, node => {
    const start = length;
    length += node.textContent.length;
    return { node, start, end: length };
  });
  // Honor manual line breaks. Otherwise split at safe sentence boundaries in text nodes,
  // leaving formatted spans, citation buttons, links, and their handlers intact.
  if (runs.some(({ node }) => node.nodeName === "BR")) return [paragraph];
  const cuts = [];
  let last = 0;
  const segmenter = new Intl.Segmenter(language === "en" ? "en" : "id", { granularity: "sentence" });
  for (const { index } of segmenter.segment(text)) {
    if (index - last < 290 || text.length - index < 130 || /^\s*\[\d+\]/.test(text.slice(index))) continue;
    if (!runs.some(({ node, start, end }) => node.nodeType === 3 && start < index && index < end)) continue;
    cuts.push(index);
    last = index;
  }
  if (!cuts.length) return [paragraph];
  const paragraphs = [element("p")];
  let cut = 0;
  for (const { node, start, end } of runs) {
    if (node.nodeType !== 3 || !(cuts[cut] < end)) {
      paragraphs.at(-1).append(node);
      continue;
    }
    const value = node.textContent;
    let offset = 0;
    while (cuts[cut] < end) {
      const next = cuts[cut++] - start;
      paragraphs.at(-1).append(value.slice(offset, next));
      paragraphs.push(element("p"));
      offset = next;
    }
    if (offset < value.length) paragraphs.at(-1).append(value.slice(offset));
  }
  return paragraphs;
}

function formatBlocks(parent, lines, options, depth = 0) {
  if (depth > 12) {
    parent.append(element("p", lines.join("\n")));
    return;
  }
  const addHeading = (level, text) => parent.append(formatInline(element("h" + Math.min(6, 2 + level)), text, options));
  let index = 0;
  while (index < lines.length) {
    const line = lines[index++];
    if (!line.trim()) continue;
    const opening = fence.exec(line);
    const title = heading.exec(line);
    const bullet = list.exec(line);
    const alignment = tableAlignment(line, lines[index]);
    if (opening) {
      const closing = new RegExp(`^ {0,3}${opening[1][0]}{${opening[1].length},} *$`);
      const code = [];
      while (index < lines.length && !closing.test(lines[index])) code.push(lines[index++]);
      if (index < lines.length) index++;
      const pre = element("pre");
      pre.append(element("code", code.join("\n")));
      parent.append(pre);
    } else if (title) addHeading(title[1].length, title[2].replace(/[ \t]+#+[ \t]*$/, ""));
    else if (!startsBlock(line) && underlined.test(lines[index] ?? "")) addHeading(lines[index++].trim().startsWith("=") ? 1 : 2, line.trim());
    else if (rule.test(line)) parent.append(element("hr"));
    else if (quote.test(line)) {
      const linesOfQuote = [line.replace(quote, "")];
      while (quote.test(lines[index] ?? "")) linesOfQuote.push(lines[index++].replace(quote, ""));
      const block = element("blockquote");
      formatBlocks(block, linesOfQuote, options, depth + 1);
      parent.append(block);
    } else if (bullet) {
      const ordered = /^\d/.test(bullet[2]);
      const items = element(ordered ? "ol" : "ul");
      if (ordered) items.start = Number.parseInt(bullet[2], 10);
      const baseIndent = bullet[1].length;
      let item = bullet;
      while (item && item[1].length === baseIndent && /^\d/.test(item[2]) === ordered) {
        const itemLines = [item[4]];
        const padding = item[1].length + item[2].length + item[3].length;
        while (index < lines.length) {
          const continuation = lines[index];
          if (continuation.trim() && continuation.search(/\S/) < padding) break;
          if (!continuation.trim() && (lines[index + 1]?.search(/\S/) ?? -1) < padding) break;
          itemLines.push(continuation.slice(padding));
          index++;
        }
        const li = element("li");
        formatBlocks(li, itemLines, options, depth + 1);
        if (li.firstChild?.nodeName === "P" && !itemLines.includes("")) li.firstChild.replaceWith(...li.firstChild.childNodes);
        items.append(li);
        if (!lines[index]?.trim() && list.test(lines[index + 1] ?? "")) index++;
        item = list.exec(lines[index] ?? "");
        if (item && item[1].length === baseIndent && /^\d/.test(item[2]) === ordered) index++;
      }
      parent.append(items);
    } else if (indent.test(line)) {
      const code = [line.replace(indent, "")];
      while (indent.test(lines[index] ?? "")) code.push(lines[index++].replace(indent, ""));
      const pre = element("pre");
      pre.append(element("code", code.join("\n")));
      parent.append(pre);
    } else if (alignment) {
      const wrapper = element("div", null, "table-wrap");
      wrapper.tabIndex = 0;
      wrapper.setAttribute("role", "region");
      wrapper.setAttribute("aria-label", options.tableLabel ?? "Tabel dalam dokumen");
      const table = element("table");
      const titles = tableCells(line);
      const header = table.createTHead().insertRow();
      titles.forEach((value, column) => {
        const cell = formatInline(element("th"), value, options);
        cell.scope = "col";
        cell.style.textAlign = alignment[column];
        header.append(cell);
      });
      const body = table.createTBody();
      index++;
      while (lines[index]?.includes("|") && !startsBlock(lines[index])) {
        const values = tableCells(lines[index++]);
        const row = body.insertRow();
        titles.forEach((_, column) => {
          const cell = formatInline(row.insertCell(), values[column] ?? "", options);
          cell.style.textAlign = alignment[column];
        });
      }
      wrapper.append(table);
      parent.append(wrapper);
    } else {
      const paragraph = [line];
      while (lines[index]?.trim() && !startsBlock(lines[index]) && !tableAlignment(lines[index], lines[index + 1]) && !underlined.test(lines[index + 1] ?? "")) {
        paragraph.push(lines[index++]);
      }
      const formatted = formatInline(element("p"), paragraphText(paragraph, options.preserveLines), options);
      const readable = depth === 0 && options.proseLanguage
        ? readableParagraphs(formatted, options.proseLanguage) : [formatted];
      for (const block of readable) parent.append(block);
    }
  }
}

const inlineImagePattern = /!\[[^\]\n]*\]\(\s*(?:<([^<>\n]+)>|([^)\s]+))(?:\s+(?:"[^"\n]*"|'[^'\n]*'))?\s*\)/g;

export function hasInlineImage(markdown, asset) {
  if (typeof markdown !== "string" || !markdown) return false;
  for (const match of markdown.matchAll(inlineImagePattern)) {
    const dest = (match[1] ?? match[2] ?? "").trim();
    if (asset ? dest === asset : dest.startsWith("assets/")) return true;
  }
  return false;
}

export function markdownDocument(text, options = {}) {
  const content = element("div", null, "document-text reader-markdown");
  formatBlocks(content, text.replace(/\r\n?/g, "\n").split("\n"), options);
  return content;
}

export function locatePassage(passages, target) {
  const locate = (matches) => {
    const exact = passages.findIndex(p => Number.isInteger(target.ordinal) &&
      p.ordinal === target.ordinal && matches(p));
    if (exact !== -1) return exact;
    const found = passages.map((p, index) => matches(p) ? index : -1).filter(index => index !== -1);
    return found.length === 1 ? found[0] : -1;
  };
  if (target.source_key) return locate(p => p.source_key === target.source_key);
  const aggregate = target.method === "agregasi tabel" &&
    /^(.+) · baris (\d+)[–-]\d+$/.exec(target.location ?? "");
  const table = target.table ?? aggregate?.[1];
  const row = target.row ?? (aggregate ? Number(aggregate[2]) : undefined);
  if (table && Number.isInteger(row)) {
    return locate(p => p.grid?.table === table &&
      row >= p.grid.first && row < p.grid.first + p.grid.rows.length);
  }
  // Older saved citations can still be matched by their displayed text and section.
  const locationMatches = p => target.location
    ? target.location === p.location
    : Boolean(target.title?.includes(" · " + p.location + " · "));
  if (target.body) {
    return locate(p => locationMatches(p) && p.body === target.body);
  }
  return locate(locationMatches);
}

function columnName(column) {
  let label = "";
  while (column > 0) {
    column--;
    label = String.fromCharCode(65 + column % 26) + label;
    column = Math.floor(column / 26);
  }
  return label;
}

function sheetHeading(text, scope) {
  const cell = element("th", text);
  cell.scope = scope;
  return cell;
}

const numericCell = /^[+−-]?\s*\d[\d.,]*(?:\s*%)?$/;
const currencies = new Set(["IDR", "USD", "EUR", "GBP"]);

function percentage(value) {
  const decimal = /^([+-]?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(value);
  if (!decimal) return value;
  const [, sign, whole, fraction = "", exponent = "0"] = decimal;
  const digits = whole + fraction;
  const point = whole.length + Number(exponent) + 2;
  if (Math.abs(point) > 400) return value;
  const integer = (point <= 0 ? "0" : digits.slice(0, point).padEnd(point, "0")).replace(/^0+(?=\d)/, "");
  const remainder = (point <= 0 ? "0".repeat(-point) + digits : digits.slice(point)).replace(/0+$/, "");
  return sign + integer + (remainder ? "." + remainder : "") + "%";
}

export function sheetDocument(grid, location) {
  const wrapper = element("div", null, "sheet-scroll");
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", "Tabel " + location);
  const table = element("table", null, "sheet-grid");
  table.createCaption().className = "visually-hidden";
  table.caption.textContent = location;
  const head = table.createTHead();
  if (Number.isInteger(grid.first_column) && grid.first_column > 0) {
    const letters = head.insertRow();
    letters.className = "sheet-letters";
    letters.setAttribute("aria-hidden", "true");
    letters.append(element("td", null, "sheet-axis"));
    grid.header.forEach((_, index) => letters.append(sheetHeading(columnName(grid.first_column + index), "col")));
  }
  const names = head.insertRow();
  names.className = "sheet-header";
  const numbered = Number.isInteger(grid.first);
  if (numbered) {
    const axis = sheetHeading(grid.header_row ?? "Baris", "col");
    axis.className = "sheet-axis";
    axis.setAttribute("aria-label", grid.header_row == null ? "Baris" : "Baris asli. Judul kolom pada baris " + grid.header_row);
    names.append(axis);
  }
  grid.header.forEach((name, index) => {
    const letter = columnName(grid.first_column + index);
    const cell = sheetHeading(name, "col");
    if (letter) cell.setAttribute("aria-label", "Kolom " + letter + (name ? ", " + name : ""));
    names.append(cell);
  });
  const body = table.createTBody();
  grid.rows.forEach((values, index) => {
    const row = body.insertRow();
    const sheetRow = grid.first + index;
    if (numbered) {
      const line = sheetHeading(sheetRow, "row");
      line.className = "sheet-axis";
      line.setAttribute("aria-label", "Baris " + sheetRow);
      row.dataset.sheetRow = sheetRow;
      row.append(line);
    }
    grid.header.forEach((_, column) => {
      const value = values[column] ?? "";
      const cell = row.insertCell();
      const type = grid.cell_types?.[`${index}:${column}`];
      if (type === "unavailable") {
        cell.textContent = "Nilai belum dihitung";
        cell.className = "sheet-unavailable";
      } else {
        cell.textContent = type === "percent" ? percentage(value) : currencies.has(type) ? value + " " + type : value;
        if (numericCell.test(value) || type === "number" || type === "percent" || currencies.has(type)) cell.className = "sheet-number";
        if (type === "percent") {
          cell.title = "Nilai tersimpan " + value;
          cell.setAttribute("aria-label", cell.textContent + ", nilai tersimpan " + value);
        }
      }
    });
  });
  wrapper.append(table);
  return wrapper;
}
