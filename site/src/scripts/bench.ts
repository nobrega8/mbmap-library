// Motion from nobrega.me (js/bench.js): panels rise in the first time they
// reach the screen, their hairline follows the mouse, and the page title
// passes through ASCII noise before it settles.

import { reduced } from "./motion.ts";

const EASE = "cubic-bezier(.22,1,.36,1)";
const PANELS = "main .card, main .page-head, main .crumbs";

// Only the outermost panels: a panel inside a panel moves with it
const panels = [...document.querySelectorAll<HTMLElement>(PANELS)].filter((el) => !el.parentElement!.closest(PANELS));
panels.forEach((el) => el.classList.add("lit"));

document.addEventListener(
  "pointermove",
  (e) => {
    const el = e.pointerType === "mouse" && (e.target as Element).closest?.<HTMLElement>(".lit");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  },
  { passive: true },
);

// Held back by paused animations, so nothing stays hidden if this fails
if (!reduced()) {
  const waiting = new Map<Element, Animation>();
  const io = new IntersectionObserver((entries) => {
    let n = 0;
    for (const e of entries) {
      const a = e.isIntersecting && waiting.get(e.target);
      if (!a) continue;
      io.unobserve(e.target);
      waiting.delete(e.target);
      a.effect!.updateTiming({ delay: n++ * 60 });
      a.play();
    }
  });
  for (const el of panels) {
    const a = el.animate([{ opacity: 0, translate: "0 16px" }, {}], { duration: 600, easing: EASE, fill: "backwards" });
    a.pause();
    waiting.set(el, a);
    io.observe(el);
  }
  addEventListener("beforeprint", () => waiting.forEach((a) => a.cancel()));
}

// Each letter keeps its width, so nothing reflows; the original markup returns
// at the end. Latin script only: splitting would break the joins of the others.
const GLYPHS = "#%&@$*+=?<>/\\|";
function decode(el: HTMLElement) {
  if (reduced() || !/^[\u0000-ɏ -⁯]*$/.test(el.textContent ?? "")) return;
  const original = el.innerHTML;
  const letters: HTMLElement[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walk.nextNode()) if (walk.currentNode.textContent!.trim()) texts.push(walk.currentNode as Text);
  for (const node of texts) {
    // one element per text node: a flex heading would lay loose words out as items
    const parts = document.createElement("span");
    // words stay whole, so a line never breaks between two letters
    for (const word of node.textContent!.split(/(\s+)/)) {
      if (!word.trim()) {
        parts.append(word);
        continue;
      }
      const box = document.createElement("span");
      box.style.whiteSpace = "nowrap";
      for (const ch of word) {
        const i = document.createElement("i");
        i.textContent = ch;
        i.className = "x";
        letters.push(i);
        box.append(i);
      }
      parts.append(box);
    }
    node.replaceWith(parts);
  }
  const step = Math.min(45, 800 / Math.max(1, letters.length));
  const start = performance.now();
  const timer = setInterval(() => {
    const t = performance.now() - start;
    let left = 0;
    letters.forEach((i, n) => {
      if (t > 200 + n * step) i.className = "";
      else {
        i.dataset.g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        left++;
      }
    });
    if (left) return;
    clearInterval(timer);
    el.innerHTML = original;
  }, 40);
}
document.querySelectorAll<HTMLElement>("main h1").forEach(decode);
