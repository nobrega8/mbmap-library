// Modbench's motion (src/lib/motion.ts and DigitRoll.svelte) without Svelte:
// a pill that slides under the selected option, and rows that move to their
// new place. Same easing and durations as
// the app, and nothing moves when the system asks for reduced motion.

export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Slides a pill under the selected child (class `on`, or aria-current) of a
 * segmented control or a navigation bar. The first placement jumps; later
 * ones slide.
 */
export function slidePill(node: HTMLElement) {
  const pill = document.createElement("span");
  pill.className = "pill";
  pill.setAttribute("aria-hidden", "true");
  node.prepend(pill);
  node.classList.add("sliding");
  let placed = false;

  const place = () => {
    const on = node.querySelector<HTMLElement>(':scope > .on, :scope > [aria-current="page"]');
    if (!on || !on.offsetWidth) {
      pill.style.opacity = "0";
      return;
    }
    if (!placed) pill.style.transition = "none";
    pill.style.opacity = "1";
    pill.style.width = `${on.offsetWidth}px`;
    pill.style.height = `${on.offsetHeight}px`;
    pill.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    if (!placed) {
      void pill.offsetWidth;
      pill.style.transition = "";
      placed = true;
    }
  };

  new MutationObserver(place).observe(node, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "aria-current"],
  });
  new ResizeObserver(place).observe(node);
  place();
}

/** Rows that were just drawn (a new page of results) fade in, a few at a time. */
export function staggerRows(body: HTMLElement, max = 12) {
  if (reduced()) return;
  [...body.children].slice(0, max).forEach((row, i) => {
    (row as HTMLElement).animate(
      [
        { opacity: 0, transform: "translateY(4px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 220, delay: i * 14, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "backwards" },
    );
  });
}

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

/** A short ring that confirms an action was accepted (a copy, a save). */
export function pulse(el: HTMLElement) {
  if (reduced()) return;
  el.animate(
    [
      { boxShadow: "0 0 0 0 rgb(var(--fg-rgb) / 0.35)" },
      { boxShadow: "0 0 0 7px rgb(var(--fg-rgb) / 0)" },
    ],
    { duration: 420, easing: "ease-out" },
  );
}

/** Swaps a button's icon with a quick blur crossfade; the new icon ends sharp. */
export function crossfadeIcon(el: HTMLElement) {
  if (reduced()) return;
  el.firstElementChild?.animate(
    [
      { opacity: 0, filter: "blur(4px)", transform: "scale(0.6) rotate(-40deg)" },
      { opacity: 1, filter: "blur(0)", transform: "none" },
    ],
    { duration: 240, easing: EASE },
  );
}

/**
 * Redraws the rows of a table body and slides the ones that were already there from
 * their old position to the new one (FLIP). Returns false when no row survived, so the
 * caller can fall back to staggerRows.
 */
export function flipRows(body: HTMLElement, redraw: () => void): boolean {
  const keyOf = (row: Element) => row.querySelector("a.row-link")?.getAttribute("href") ?? "";
  const before = new Map<string, number>();
  for (const row of body.children) before.set(keyOf(row), row.getBoundingClientRect().top);
  redraw();
  if (reduced()) return true;
  let moved = 0;
  for (const row of body.children) {
    const old = before.get(keyOf(row));
    if (old === undefined) continue;
    const dy = old - row.getBoundingClientRect().top;
    if (Math.abs(dy) < 1) continue;
    moved++;
    (row as HTMLElement).animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 260, easing: EASE });
  }
  return moved > 0;
}
