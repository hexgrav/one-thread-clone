// Runtime identity layer.
// "study" mode leaves the reference UI untouched.
// "hexgrave" mode rewrites brand strings in text nodes and link/label attributes,
// including nodes the runtime creates later (chapters, rail, index, work labels, modal).

const ATTRS = ["href", "aria-label", "title", "alt", "content", "data-label"];

function buildMapper(pairs) {
  const sorted = [...pairs].sort((a, b) => b[0].length - a[0].length);
  return (input) => {
    if (!input) return input;
    let out = input;
    for (const [from, to] of sorted) {
      if (from !== to && out.includes(from)) out = out.split(from).join(to);
    }
    return out;
  };
}

export function applyIdentity(config) {
  const profile = config.identities?.[config.identity];
  if (!profile) return;

  document.documentElement.dataset.identity = config.identity;
  if (profile.title) document.title = profile.title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && profile.description) meta.setAttribute("content", profile.description);

  // Study mode = untouched reference content.
  if (config.identity === "study") return;

  const map = buildMapper(profile.replacements || []);

  const fixMonogram = () => {
    if (!profile.monogram) return;
    const b = document.querySelector(".mark-pic b");
    if (b && b.textContent !== profile.monogram) b.textContent = profile.monogram;
  };

  const fixAvatar = () => {
    if (profile.avatar === "") {
      document.querySelectorAll(".mark-pic img").forEach((img) => img.remove());
    } else if (profile.avatar) {
      const img = document.querySelector(".mark-pic img");
      if (img && img.getAttribute("src") !== profile.avatar) img.setAttribute("src", profile.avatar);
    }
  };

  const fixAwwwards = () => {
    if (profile.showAwwwards === false) {
      const el = document.getElementById("awwwards");
      if (el) el.style.display = "none";
    }
  };

  // Chapter titles are written as one <span class="ch-char"> per letter, so a phrase
  // replacement cannot match a single text node. Rebuild the split title from the mapped phrase.
  const fixChapterTitle = () => {
    const el = document.getElementById("ch-title");
    if (!el) return;
    const words = [...el.querySelectorAll(".ch-word")];
    const raw = words.map((w) => w.textContent).join(" ");
    if (!raw) return;
    const next = map(raw);
    if (next === raw) return;
    const frag = document.createDocumentFragment();
    let index = 0;
    next.split(" ").forEach((word, wi) => {
      if (wi) frag.appendChild(document.createTextNode(" "));
      const wordEl = document.createElement("span");
      wordEl.className = "ch-word";
      for (const ch of word) {
        const charEl = document.createElement("span");
        charEl.className = "ch-char";
        charEl.style.setProperty("--i", String(index++));
        charEl.textContent = ch;
        wordEl.appendChild(charEl);
      }
      frag.appendChild(wordEl);
    });
    el.replaceChildren(frag);
    el.setAttribute("aria-label", next);
  };

  const processText = (node) => {
    const value = node.nodeValue;
    const next = map(value);
    if (next !== value) node.nodeValue = next;
  };

  const processAttrs = (el) => {
    for (const attr of ATTRS) {
      if (!el.hasAttribute || !el.hasAttribute(attr)) continue;
      const value = el.getAttribute(attr);
      const next = map(value);
      if (next !== value) el.setAttribute(attr, next);
    }
  };

  const sweep = (root) => {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      processText(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) processAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) processText(n);
    root.querySelectorAll?.("*").forEach(processAttrs);
  };

  const applyAll = (scope = document.body) => {
    sweep(scope);
    fixChapterTitle();
    fixMonogram();
    fixAvatar();
    fixAwwwards();
  };

  // Initial pass + observer for runtime-rendered nodes.
  applyAll();
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === "characterData") processText(m.target);
      else if (m.type === "attributes") processAttrs(m.target);
      else if (m.type === "childList") m.addedNodes.forEach((node) => sweep(node));
    }
    fixChapterTitle();
    fixMonogram();
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
  // Late runtime patches (chapter copy is also written imperatively on scroll).
  window.addEventListener("load", () => applyAll());
  setTimeout(() => applyAll(), 0);
  setTimeout(() => applyAll(), 500);
  setTimeout(() => applyAll(), 2000);
}
