const citationSelector = "button.inline-citation";

export function groupChatCitations(answer, language = "id") {
  const doc = answer.ownerDocument;
  const lang = language === "en" ? "en" : "id";
  for (const first of answer.querySelectorAll(citationSelector)) {
    if (first.parentElement.classList.contains("chat-citation-extra")) continue;

    let count = 0;
    let last = first;
    // Stay within one parent and stop at any prose, punctuation, or markup.
    for (let next = first.nextSibling; next; next = next.nextSibling) {
      if (next.nodeType === 3 && !next.textContent.trim()) continue;
      if (!next.matches?.(citationSelector)) break;
      last = next;
      count++;
    }
    if (count < 2) continue;

    const extra = doc.createElement("span");
    extra.className = "chat-citation-extra";
    // Move the original buttons and their intervening whitespace, not copies.
    const after = last.nextSibling;
    while (first.nextSibling !== after) extra.append(first.nextSibling);

    const toggle = doc.createElement("button");
    toggle.type = "button";
    toggle.className = "chat-citation-toggle";
    toggle.lang = lang;
    const setExpanded = (expanded) => {
      extra.hidden = !expanded;
      const marker = `${expanded ? "−" : "+"}${count}`;
      const text = lang === "en"
        ? `${expanded ? "Hide" : "Show"} ${count} more citations`
        : `${expanded ? "Sembunyikan" : "Tampilkan"} ${count} kutipan tambahan`;
      toggle.textContent = marker;
      toggle.title = text;
      toggle.setAttribute("aria-label", `${marker}: ${text}`);
      toggle.setAttribute("aria-expanded", String(expanded));
    };
    setExpanded(false);
    // Native button activation handles Enter and Space; Tab reaches the revealed citations in order.
    toggle.addEventListener("click", () => setExpanded(extra.hidden));
    first.after(toggle, extra);
  }
}
