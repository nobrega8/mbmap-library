// Modbench's motion (src/lib/motion.ts and DigitRoll.svelte) without Svelte:
// a pill that slides under the selected option, numbers that roll like an
// odometer, and content that rises into view. Same easing and durations as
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

/** A number drawn as columns of digits that roll to their value. */
export function digitRoll(el: HTMLElement, value: string) {
  el.classList.add("roll");
  el.setAttribute("aria-label", value);
  el.innerHTML = [...value]
    .map((c) =>
      c >= "0" && c <= "9"
        ? `<span class="col" aria-hidden="true"><span class="strip" style="transform:translateY(0)">${Array.from({ length: 10 }, (_, n) => `<span>${n}</span>`).join("")}</span></span>`
        : `<span aria-hidden="true">${c}</span>`,
    )
    .join("");
  const strips = [...el.querySelectorAll<HTMLElement>(".strip")];
  const digits = [...value].filter((c) => c >= "0" && c <= "9").map(Number);
  const roll = () =>
    strips.forEach((s, i) => {
      // Columns further right start a little later, as an odometer settles
      s.style.transitionDelay = `${i * 40}ms`;
      s.style.transform = `translateY(${-digits[i]! * 10}%)`;
    });
  if (reduced()) roll();
  else requestAnimationFrame(() => requestAnimationFrame(roll));
}

/** Rolls every [data-roll] number once it scrolls into view. */
export function rollNumbers(root: ParentNode = document) {
  const els = [...root.querySelectorAll<HTMLElement>("[data-roll]")];
  if (!els.length) return;
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        seen.unobserve(e.target);
        const el = e.target as HTMLElement;
        digitRoll(el, el.dataset.roll!);
      }
    },
    { threshold: 0.4 },
  );
  els.forEach((el) => seen.observe(el));
}

/** Content that rises into view as it scrolls in (revealIn in the app). */
export function revealOnScroll(root: ParentNode = document) {
  const els = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
  if (reduced() || !("IntersectionObserver" in window)) return;
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        seen.unobserve(e.target);
        (e.target as HTMLElement).classList.add("shown");
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  for (const el of els) {
    // Already on screen at load: no animation, so nothing shifts or flashes
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.92) continue;
    el.classList.add("reveal");
    seen.observe(el);
  }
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

/** A button that leans a few pixels towards the cursor. Mouse and pen only, never touch. */
export function magnetic(el: HTMLElement, reach = 6) {
  if (reduced() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    el.style.transition = "transform 0.12s ease-out";
    el.style.translate = `${(dx * reach).toFixed(1)}px ${(dy * reach * 0.6).toFixed(1)}px`;
  });
  el.addEventListener("pointerleave", () => {
    el.style.transition = `translate 0.35s ${EASE}`;
    el.style.translate = "";
  });
}

/**
 * Text that settles from scrambled characters into its real value, once.
 * The real text is in the accessible name from the start; use on decoration only.
 */
export function decode(el: HTMLElement, ms = 520) {
  const final = el.textContent ?? "";
  if (reduced() || !final) return;
  el.setAttribute("aria-label", final);
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const start = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / ms);
    const fixed = Math.floor(p * final.length);
    el.textContent = [...final]
      .map((c, i) => (i < fixed || c === " " || c === "·" ? c : glyphs[Math.floor(Math.random() * glyphs.length)]))
      .join("");
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = final;
  };
  requestAnimationFrame(tick);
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
