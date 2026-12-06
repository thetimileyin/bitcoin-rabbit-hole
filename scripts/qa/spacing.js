// QA helper: finds things that touch when they should have breathing room.
// Usage: serve it (e.g. copy to public/ temporarily), load it in the browser, then run
//   window.__findTight(document)  // or an iframe's contentDocument at several widths
// It measures actual glyphs (text ranges) and small visible marks (dots, squares, icons),
// not element boxes, so padded buttons and grid cells don't count as touching.
// Reports pairs on the same line that are less than 6px apart or overlap.
// Text next to text in the same paragraph is ignored: that's normal word flow.
window.__findTight = function (doc) {
  const win = doc.defaultView;
  const items = [];
  const blockOf = (el) => {
    for (let n = el; n; n = n.parentElement) if (!win.getComputedStyle(n).display.startsWith("inline")) return n;
    return doc.body;
  };
  const hidden = (el) => {
    for (let n = el; n && n !== doc.body; n = n.parentElement) {
      const s = win.getComputedStyle(n);
      if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) === 0 || n.classList?.contains("sr-only")) return true;
    }
    return false;
  };

  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  let t;
  while ((t = walker.nextNode())) {
    if (!t.textContent.trim()) continue;
    const el = t.parentElement;
    if (!el || hidden(el) || el.closest("script,style,svg")) continue;
    const r = doc.createRange();
    r.selectNodeContents(t);
    for (const rc of r.getClientRects()) if (rc.width > 1) items.push({ kind: "text", r: rc, block: blockOf(el), el, label: t.textContent.trim().slice(0, 28) });
  }
  for (const el of doc.querySelectorAll("body *")) {
    if (hidden(el)) continue;
    const s = win.getComputedStyle(el);
    const rc = el.getBoundingClientRect();
    const filled = s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent";
    const isMark =
      (el.tagName === "svg" && rc.width < 40 && rc.width > 2) || (filled && rc.width > 0 && rc.width <= 16 && rc.height <= 40 && !el.textContent.trim());
    if (isMark) items.push({ kind: "mark", r: rc, block: blockOf(el.parentElement || el), el, label: `<${el.tagName.toLowerCase()} ${(el.className.baseVal ?? el.className).toString().slice(0, 30)}>` });
  }

  const out = new Set();
  for (const a of items)
    for (const b of items) {
      if (a === b || a.r.left >= b.r.left) continue;
      if (a.kind === "text" && b.kind === "text" && (a.block === b.block || a.block.contains(b.el) || b.block.contains(a.el))) continue;
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const overlapY = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (overlapY < Math.min(a.r.height, b.r.height) * 0.4) continue;
      const gap = b.r.left - a.r.right;
      if (gap >= -2 && gap < 6) out.add(`${Math.round(gap)}px  "${a.label}" → "${b.label}"`);
    }
  return [...out];
};
