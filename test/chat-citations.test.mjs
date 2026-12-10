import assert from "node:assert/strict";
import test from "node:test";
import { groupChatCitations } from "../docs/lib/chat-citations.js";

// Minimal detached DOM for sibling traversal, reparenting, and click listeners.
function nextSibling(node) {
  const siblings = node.parentElement.childNodes;
  return siblings[siblings.indexOf(node) + 1] ?? null;
}

class Element extends EventTarget {
  nodeType = 1;
  className = "";
  childNodes = [];
  attributes = new Map();

  constructor(tagName, textContent = "") {
    super();
    this.tagName = tagName;
    this.textContent = textContent;
  }

  get ownerDocument() { return { createElement: tag => new Element(tag) }; }
  get classList() { return { contains: name => this.className === name }; }
  get nextSibling() { return nextSibling(this); }

  matches(selector) { return `${this.tagName}.${this.className}` === selector; }
  querySelectorAll(selector) {
    return this.childNodes.flatMap(child => child.nodeType !== 1 ? [] : [
      ...(child.matches(selector) ? [child] : []), ...child.querySelectorAll(selector),
    ]);
  }

  insert(index, children) {
    for (const child of children) {
      const siblings = child.parentElement?.childNodes;
      if (siblings) siblings.splice(siblings.indexOf(child), 1);
      child.parentElement = this;
    }
    this.childNodes.splice(index, 0, ...children);
  }

  append(...children) { this.insert(this.childNodes.length, children); }
  after(...children) {
    const parent = this.parentElement;
    parent.insert(parent.childNodes.indexOf(this) + 1, children);
  }
  setAttribute(name, value) { this.attributes.set(name, value); }
  getAttribute(name) { return this.attributes.get(name); }
  click() { this.dispatchEvent(new Event("click")); }
}

const text = textContent => ({ nodeType: 3, textContent, get nextSibling() { return nextSibling(this); } });
function element(tag, ...children) {
  const node = new Element(tag);
  node.append(...children);
  return node;
}
function citation(number) {
  const node = new Element("button", `[${number}]`);
  node.className = "inline-citation";
  return node;
}

function visibleButtons(node) {
  if (node.hidden || node.nodeType !== 1) return [];
  return node.tagName === "button" ? [node] : node.childNodes.flatMap(visibleButtons);
}

test("a five-citation run keeps the first button and reveals the original buttons in order", () => {
  const citations = [1, 2, 3, 4, 16].map(citation);
  const [first, second, third, fourth, last] = citations;
  const hits = [];
  citations.forEach(button => button.addEventListener("click", () => hits.push(button.textContent)));
  const claim = text("A claim ");
  const space = text(" ");
  const tab = text("\t");
  const newline = text("\n");
  const ending = text(" and more prose.");
  const paragraph = element("p", claim, first, space, second, tab, third, fourth, newline, last, ending);
  const answer = element("div", paragraph);

  groupChatCitations(answer, "en");
  const [before, kept, toggle, extra, after] = paragraph.childNodes;
  assert.deepEqual([before, kept, after], [claim, first, ending]);
  assert.equal(toggle.tagName, "button");
  assert.equal(toggle.type, "button");
  assert.equal(toggle.lang, "en");
  assert.equal(toggle.textContent, "+4");
  assert.equal(toggle.title, "Show 4 more citations");
  assert.equal(toggle.getAttribute("aria-label"), "+4: Show 4 more citations");
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  assert.deepEqual(visibleButtons(answer), [first, toggle]);
  first.click();

  toggle.click();
  assert.equal(toggle.getAttribute("aria-expanded"), "true");
  assert.equal(toggle.title, "Hide 4 more citations");
  assert.deepEqual(extra.childNodes, [space, second, tab, third, fourth, newline, last]);
  assert.deepEqual(visibleButtons(answer), [first, toggle, second, third, fourth, last]);
  [second, third, fourth, last].forEach(button => button.click());
  assert.deepEqual(hits, ["[1]", "[2]", "[3]", "[4]", "[16]"]);

  toggle.click();
  groupChatCitations(answer, "en");
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  assert.deepEqual(visibleButtons(answer), [first, toggle]);
  assert.deepEqual(paragraph.childNodes, [claim, first, toggle, extra, ending]);
});

test("only whitespace-separated sibling buttons count, and separate runs stay independent", () => {
  const pair = element("p", citation(1), text(" "), citation(2));
  const singles = element("p", citation(3), text(", "), citation(4), text("[99]"), citation(5), element("br"), citation(6), element("em", citation(7)));
  const separate = element("p", citation(8));
  const runs = element("p", citation(9), citation(10), citation(11), text(". Next claim "), citation(12), text(" "), citation(13), citation(14));
  const answer = element("div", pair, singles, separate, runs);
  const outside = [pair, singles, separate].map(node => [...node.childNodes]);
  groupChatCitations(answer);

  assert.deepEqual([pair, singles, separate].map(node => node.childNodes), outside);
  const toggles = answer.querySelectorAll("button.chat-citation-toggle");
  assert.equal(toggles.length, 2);
  assert.deepEqual(toggles.map(button => button.textContent), ["+2", "+2"]);
  assert.equal(toggles[0].lang, "id");
  assert.equal(toggles[0].title, "Tampilkan 2 kutipan tambahan");
  assert.equal(toggles[0].getAttribute("aria-label"), "+2: Tampilkan 2 kutipan tambahan");
  toggles[0].click();
  assert.equal(toggles[0].getAttribute("aria-expanded"), "true");
  assert.equal(toggles[0].title, "Sembunyikan 2 kutipan tambahan");
  assert.equal(toggles[1].getAttribute("aria-expanded"), "false");
});
