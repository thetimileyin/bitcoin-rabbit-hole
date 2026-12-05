// QA helper: finds layout overflow in a rendered page.
// Usage: serve it (e.g. copy to public/ temporarily), load it in the browser, then run
//   window.__findOverflow(document)  // or an iframe's contentDocument at 1440/1024/768/375px
// Reports sideways page scroll, text or graphics escaping their bordered box, and clipped content.
window.__findOverflow = function (doc) {
  const win = doc.defaultView;
  const issues = [];
  const W = doc.documentElement.clientWidth;
  if (doc.documentElement.scrollWidth > W + 1) {
    issues.push(`page scrolls sideways by ${doc.documentElement.scrollWidth - W}px`);
  }
  const cs = (el) => win.getComputedStyle(el);
  const isScroller = (el) => {
    const s = cs(el);
    return /(auto|scroll)/.test(s.overflowX);
  };
  const skip = (el) => {
    for (let n = el; n && n !== doc.body; n = n.parentElement) {
      const s = cs(n);
      if (s.display === "none" || s.visibility === "hidden") return true;
      if (n.classList.contains("sr-only")) return true;
      if (n.getAttribute("aria-hidden") === "true" && (s.position === "absolute" || s.pointerEvents === "none")) return true;
      if (n.classList.contains("bloom-fill")) return true;
      if (isScroller(n) && n !== el) return true;
    }
    return false;
  };
  const isBox = (el) => {
    const s = cs(el);
    const bordered = ["Left", "Right"].every((side) => parseFloat(s[`border${side}Width`]) > 0);
    return bordered || el.tagName === "FIGURE" || el.tagName === "ARTICLE" || s.overflowX === "hidden";
  };
  const label = (el) => {
    const cls = typeof el.className === "string" ? el.className : el.className?.baseVal || "";
    const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `<${el.tagName.toLowerCase()} class="${cls.slice(0, 50)}"> "${text}"`;
  };
  const seen = new Set();
  for (const el of doc.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const isGraphic = el.tagName === "svg" || el.tagName === "IMG";
    if (!hasText && !isGraphic) continue;
    if (skip(el)) continue;
    // Nearest bordered/clipping box ancestor.
    let box = el.parentElement;
    while (box && box !== doc.body && !isBox(box)) box = box.parentElement;
    if (box && box !== doc.body) {
      const b = box.getBoundingClientRect();
      const over = Math.max(r.right - b.right, b.left - r.left);
      if (over > 1.5) {
        const key = label(el);
        if (!seen.has(key)) {
          seen.add(key);
          issues.push(`escapes its box by ${Math.round(over)}px: ${key}`);
        }
      }
    }
    // Content silently clipped inside an overflow:hidden element (ignore deliberate ellipsis).
    const s = cs(el);
    if (s.overflowX === "hidden" && s.textOverflow !== "ellipsis" && el.scrollWidth > el.clientWidth + 2) {
      const key = "clip:" + label(el);
      if (!seen.has(key)) {
        seen.add(key);
        issues.push(`content clipped by ${el.scrollWidth - el.clientWidth}px: ${label(el)}`);
      }
    }
    // Text wider than the viewport.
    if (hasText && (r.right > W + 1 || r.left < -1)) {
      const key = "vp:" + label(el);
      if (!seen.has(key)) {
        seen.add(key);
        issues.push(`off-screen: ${label(el)}`);
      }
    }
  }
  return issues;
};
