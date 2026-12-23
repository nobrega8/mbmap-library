// What every page does: the theme button, the menu on small screens, the
// ⌘K / Ctrl+K search menu (as in Modbench) and copy confirmations.

import { statusLabel } from "../i18n/labels.ts";
import { locale, t as tr } from "./i18n.ts";
import { pageHref, localizeUrl } from "../lib/base.ts";
import { icon } from "../lib/icons.ts";
import { registerLink, vendorTile } from "../lib/device-row.ts";
import { crossfadeIcon, pulse, reduced, slidePill } from "./motion.ts";
import "./relative-time.ts";

// In some languages the seven tabs do not fit beside the header buttons: first
// tighten the bar, then leave only the icon on the tabs that are not current.
const header = document.getElementById("bar")!;
const tabsNav = document.getElementById("tabs")!;
function fitTabs() {
  header.classList.remove("tight", "small-search", "icons-only");
  const crowded = () => {
    const last = tabsNav.lastElementChild!.getBoundingClientRect();
    if (!last.width) return false; // the tabs are in the menu
    const label = header.querySelector<HTMLElement>(".search-open span");
    // a label cut short counts as crowded too
    if (label?.offsetWidth && label.parentElement!.scrollWidth > label.parentElement!.clientWidth) return true;
    return [...header.querySelectorAll<HTMLElement>(".bar-tools > *")].some((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.left < last.right + 8;
    });
  };
  for (const step of ["tight", "small-search", "icons-only"]) if (crowded()) header.classList.add(step);
}
fitTabs();
window.addEventListener("resize", fitTabs);
void document.fonts.ready.then(fitTabs);

document.querySelectorAll<HTMLElement>(".tabs, [data-pill], .segmented").forEach(slidePill);
import {
  type Hit,
  REGISTER_QUERY_MIN,
  escapeHtml,
  highlight,
  loadDevices,
  loadRegisters,
  search,
} from "./search-core.ts";

const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
document.querySelectorAll<HTMLElement>("[data-mod]").forEach((k) => {
  k.textContent = isMac ? "⌘K" : "Ctrl K";
});

// ── theme: system → light → dark, stored like Modbench's setting ──
const themeBtn = document.getElementById("theme") as HTMLButtonElement;
const THEMES = ["system", "light", "dark"] as const;
type Theme = (typeof THEMES)[number];
function currentTheme(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
}
function showTheme(t: Theme) {
  themeBtn.innerHTML = icon(t === "system" ? "system" : t === "light" ? "sun" : "moon");
  crossfadeIcon(themeBtn);
  themeBtn.title = tr("theme.label", { theme: tr(`theme.${t}` as const) });
  themeBtn.setAttribute("aria-label", themeBtn.title);
}
// Kept apart from the page: during the transition the page still shows the old theme,
// and a second quick click must continue from the theme the first one chose.
let chosen = currentTheme();
themeBtn.addEventListener("click", () => {
  const next = THEMES[(THEMES.indexOf(chosen) + 1) % THEMES.length]!;
  chosen = next;
  const apply = () => {
    if (next === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
    try {
      if (next === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {}
    showTheme(next);
  };
  // The new theme grows out of the button as a circle. The theme changes either way:
  // without View Transitions, or with reduced motion, it just switches.
  if (reduced() || !document.startViewTransition) {
    apply();
    return;
  }
  const r = themeBtn.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.classList.add("theming");
  const vt = document.startViewTransition(apply);
  vt.ready.then(() =>
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 460, easing: "cubic-bezier(0.32, 0.72, 0, 1)", pseudoElement: "::view-transition-new(root)" },
    ),
  );
  vt.finished.finally(() => root.classList.remove("theming"));
});
showTheme(currentTheme());

// ── language menu: closes with a short animation, on a click elsewhere and on Escape ──
// A language picked in the menu is remembered, so the English page stops following the browser language.
document.querySelectorAll<HTMLAnchorElement>("#lang-menu a[data-lang]").forEach((a) =>
  a.addEventListener("click", () => {
    try {
      localStorage.setItem("lang", a.dataset.lang ?? "");
    } catch {
      /* storage is blocked: the choice is not remembered */
    }
  }),
);
const langMenu = document.getElementById("lang-menu") as HTMLDetailsElement | null;
if (langMenu) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let closing = false;
  const closeLang = (refocus = false) => {
    if (!langMenu.open || closing) return;
    if (reduce) {
      langMenu.open = false;
    } else {
      closing = true;
      langMenu.classList.add("closing");
      setTimeout(() => {
        langMenu.open = false;
        langMenu.classList.remove("closing");
        closing = false;
      }, 120);
    }
    if (refocus) (langMenu.querySelector("summary") as HTMLElement).focus();
  };
  // Clicking the button while it is open plays the closing animation instead of cutting it off
  langMenu.querySelector("summary")!.addEventListener("click", (e) => {
    if (langMenu.open) {
      e.preventDefault();
      closeLang();
    }
  });
  document.addEventListener("click", (e) => {
    if (!langMenu.contains(e.target as Node)) closeLang();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLang(true);
  });
}

// ── menu on small screens ──
const bar = document.getElementById("bar")!;
const menuBtn = document.getElementById("menu")!;
menuBtn.addEventListener("click", () => {
  const open = bar.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});

// ── toast and copy ──
const toastEl = document.getElementById("toast")!;
const MAX_TOASTS = 3;
// Toasts stack, newest at the bottom, at most three. The same text again does not add a
// toast, it keeps the one on screen alive. A confirmation is a glance; an error is a
// sentence to read, so it stays longer and is announced at once (role=alert).
export function toast(text: string, error = false) {
  const same = [...toastEl.children].find((n) => n.textContent === text) as HTMLElement | undefined;
  const item = same ?? document.createElement("div");
  if (!same) {
    item.className = "toast-item";
    item.textContent = text;
    toastEl.append(item);
    while (toastEl.children.length > MAX_TOASTS) toastEl.firstElementChild!.remove();
  }
  item.classList.toggle("error", error);
  if (error) item.setAttribute("role", "alert");
  clearTimeout(Number(item.dataset.timer));
  item.dataset.timer = String(
    window.setTimeout(() => {
      item.classList.add("leaving");
      setTimeout(() => item.remove(), reduced() ? 0 : 180);
    }, error ? 6000 : 1600),
  );
  item.classList.remove("leaving");
}

export async function copy(text: string, what = tr("toast.copied"), from?: HTMLElement) {
  try {
    await navigator.clipboard.writeText(text);
    if (from) pulse(from);
    toast(what);
  } catch {
    toast(tr("toast.copyFailed"), true);
  }
}

// ── search menu ──
const dialog = document.getElementById("cmd") as HTMLDialogElement;
const input = document.getElementById("cmd-input") as HTMLInputElement;
const list = document.getElementById("cmd-list") as HTMLUListElement;
let hits: Hit[] = [];
let selected = 0;
let seq = 0;
const LIMIT = 30;

function itemHtml(h: Hit, i: number, q: string): string {
  const e = h.entry;
  const status = e.s
    ? `<span class="status ${e.s}" title="${statusLabel(locale, e.s)}">${icon(e.s, 14)}</span>`
    : "";
  const sub = h.line
    ? tr("search.registerLine", { line: highlight(h.line, q) })
    : e.d
      ? highlight(e.d, q)
      : tr("search.registerCount", { n: e.r });
  return `<li class="cmd-item" role="option" id="cmd-${i}" aria-selected="${i === selected}">
    <a href="${registerLink(localizeUrl(e.u, locale), h.line)}" tabindex="-1">${vendorTile(e.v, e.i)}
    <span class="cmd-text"><span class="cmd-title">${highlight(e.v, q)} <b>${highlight(e.m, q)}</b></span>
    <span class="cmd-sub">${sub}</span></span>${status}</a></li>`;
}

function render(q: string, note = "") {
  if (!hits.length) {
    if (q) document.dispatchEvent(new CustomEvent("mb:nomatch", { detail: q }));
    list.innerHTML = q
      ? `<li class="empty"><strong>${tr("search.noMatch", { q: escapeHtml(q) })}</strong>${note || `${tr("search.noMatchHint")} <a href="${pageHref("/contribute", locale)}">${tr("search.requestOrAdd")}</a>.`}</li>`
      : `<li class="empty">${note || tr("search.type")}</li>`;
    input.removeAttribute("aria-activedescendant");
    return;
  }
  list.innerHTML = hits.slice(0, LIMIT).map((h, i) => itemHtml(h, i, q)).join("") +
    (note ? `<li class="cmd-group key">${note}</li>` : "");
  input.setAttribute("aria-activedescendant", `cmd-${selected}`);
}

async function update() {
  const q = input.value.trim();
  const mine = ++seq;
  selected = 0;
  let entries;
  try {
    entries = await loadDevices();
  } catch {
    hits = [];
    render(q, tr("search.loadFail"));
    return;
  }
  if (mine !== seq) return;
  if (!q) {
    hits = [];
    render("");
    return;
  }
  hits = search(entries, q);
  render(q, q.length >= REGISTER_QUERY_MIN ? tr("search.searchingRegisters") : "");
  if (q.length < REGISTER_QUERY_MIN) return;
  try {
    const regs = await loadRegisters();
    if (mine !== seq) return;
    hits = search(entries, q, regs);
    render(q);
  } catch {
    if (mine === seq) render(q, tr("search.registersFail"));
  }
}

function move(step: number) {
  const n = Math.min(hits.length, LIMIT);
  if (!n) return;
  list.querySelector(`#cmd-${selected}`)?.setAttribute("aria-selected", "false");
  selected = (selected + step + n) % n;
  const li = list.querySelector(`#cmd-${selected}`);
  li?.setAttribute("aria-selected", "true");
  li?.scrollIntoView({ block: "nearest" });
  input.setAttribute("aria-activedescendant", `cmd-${selected}`);
}

export function openSearch(initial = "", from?: HTMLElement) {
  if (dialog.open) return;
  input.value = initial;
  dialog.showModal();
  // Opened from the button: the menu grows out of it, not out of thin air
  if (from && !reduced()) {
    const b = from.getBoundingClientRect();
    const d = dialog.getBoundingClientRect();
    dialog.style.transformOrigin = `${b.left + b.width / 2 - d.left}px ${b.top + b.height / 2 - d.top}px`;
    dialog.classList.add("from-button");
  } else {
    dialog.classList.remove("from-button");
  }
  input.focus();
  update();
}

input.addEventListener("input", update);
input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    move(e.key === "ArrowDown" ? 1 : -1);
  } else if (e.key === "Enter") {
    const h = hits[selected];
    if (h) location.href = registerLink(localizeUrl(h.entry.u, locale), h.line);
  }
});
list.addEventListener("mousemove", (e) => {
  const li = (e.target as HTMLElement).closest<HTMLElement>(".cmd-item");
  if (!li) return;
  const i = Number(li.id.slice(4));
  if (i !== selected) move(i - selected);
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
document.querySelectorAll("[data-cmd-open]").forEach((b) => b.addEventListener("click", () => openSearch("", b as HTMLElement)));

document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    if (dialog.open) dialog.close();
    else openSearch();
    return;
  }
  // "/" focuses the page's own search when it has one, or opens the menu
  if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
    const t = e.target as HTMLElement;
    if (t.closest("input, textarea, select, [contenteditable]")) return;
    e.preventDefault();
    const own = document.querySelector<HTMLInputElement>("[data-page-search]");
    if (own) own.focus();
    else openSearch();
  }
});
