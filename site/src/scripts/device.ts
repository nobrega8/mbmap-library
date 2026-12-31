// A device page: the register table (search, filters, order, pages and
// details) and the raw file. The page carries the first rows; the whole map
// is fetched once, from the copy of the file served next to the page, and
// read with the same code the build uses.

import { parseMap, type MapInfo, type Register } from "../lib/normalize.ts";
import { REGISTER_COLUMNS, REGISTER_PAGE, registerDetail, registerRow, registerRows } from "../lib/register-row.ts";
import { fold, parseInteger } from "../lib/mbmap.ts";
import { PROMO } from "../lib/promo.ts";
import { count as countOf } from "../i18n/index.ts";
import { LOCALE_TAG } from "../i18n/locales.ts";
import { locale, t as trans } from "./i18n.ts";
import { highlightJson } from "../lib/json-highlight.ts";
import { staggerRows } from "./motion.ts";
import { copy, toast } from "./shell.ts";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const table = $("reg-table")!;
const body = $("reg-body")!;
const q = $<HTMLInputElement>("reg-q")!;
const area = $<HTMLSelectElement>("reg-area");
const access = $<HTMLSelectElement>("reg-access");
const group = $<HTMLSelectElement>("reg-group");
const sort = $<HTMLSelectElement>("reg-sort")!;
const count = $("reg-count")!;
const empty = $("reg-empty")!;
const pager = $("reg-pager")!;
const pageLabel = $("reg-page")!;
const prev = $<HTMLButtonElement>("reg-prev")!;
const next = $<HTMLButtonElement>("reg-next")!;
const mapUrl = table.dataset.map!;
const addressBase = Number(table.dataset.base) || 0;

let text: Promise<string> | null = null;
let map: MapInfo | null = null;
let page = 1;
const open = new Set<number>();

function fetchText(): Promise<string> {
  text ??= fetch(mapUrl).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.text();
  });
  text.catch(() => (text = null));
  return text;
}

// ── tabs ──
const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
function selectTab(id: string, focus = false) {
  for (const t of tabs) {
    const on = t.getAttribute("aria-controls") === id;
    t.setAttribute("aria-selected", String(on));
    t.classList.toggle("on", on);
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute("aria-controls")!)!.hidden = !on;
    if (on && focus) t.focus();
  }
  if (id === "raw") showRaw();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => {
    const id = t.getAttribute("aria-controls")!;
    selectTab(id);
    history.replaceState(null, "", id === "raw" ? "#raw" : location.pathname + location.search);
  });
  t.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]!;
    selectTab(n.getAttribute("aria-controls")!, true);
  });
});
document.querySelectorAll<HTMLAnchorElement>("[data-tab-link]").forEach((a) =>
  a.addEventListener("click", () => {
    selectTab(a.dataset.tabLink!);
  }),
);
if (location.hash === "#raw") selectTab("raw");

// A link to a folded section opens it.
function openTarget() {
  const el = location.hash && document.getElementById(location.hash.slice(1));
  const fold = el ? el.closest("details") : null;
  if (fold) fold.open = true;
}
addEventListener("hashchange", openTarget);
openTarget();

// ── registers ──
function matches(r: Register, words: string[], num: number | null): boolean {
  if (num != null && (r.address === num || r.wire === num)) return true;
  if (!words.length) return num == null;
  const hay = fold(`${r.name} ${r.group ?? ""} ${r.description ?? ""} ${r.unit ?? ""} ${r.address}`);
  return words.every((w) => hay.includes(w));
}

function filtered(): Register[] {
  if (!map) return [];
  const query = q.value.trim();
  const num = /^(\d+|0x[0-9a-f]+)$/i.test(query) ? parseInteger(query) : null;
  const words = num != null && /^0x/i.test(query) ? [] : fold(query).split(/\s+/).filter(Boolean);
  let regs = map.registers.filter(
    (r) =>
      (!area?.value || r.area === area.value) &&
      (!access?.value || (access.value === "w" ? r.access !== "R" : r.access === access.value)) &&
      (!group?.value || r.group === group.value) &&
      (!query || matches(r, words, num)),
  );
  if (sort.value === "address") regs = [...regs].sort((a, b) => a.area.localeCompare(b.area) || a.wire - b.wire);
  else if (sort.value === "name") regs = [...regs].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  return regs;
}

function render(animate = true) {
  if (!map) return;
  const regs = filtered();
  const pages = Math.max(1, Math.ceil(regs.length / REGISTER_PAGE));
  page = Math.min(page, pages);
  const query = q.value.trim();
  const mark = /^0x/i.test(query) ? "" : query;
  const shown = regs.slice((page - 1) * REGISTER_PAGE, page * REGISTER_PAGE);
  const one = (r: Register) => {
    const row = registerRow(r, mark, locale);
    return open.has(r.i)
      ? row.replace('aria-expanded="false"', 'aria-expanded="true"').replace("<tr ", '<tr class="open" ') +
          registerDetail(r, addressBase, REGISTER_COLUMNS.length, locale)
      : row;
  };
  // Group headings only in the map's own order: any other order scatters the groups.
  body.classList.toggle("grouped", !sort.value);
  body.innerHTML = sort.value ? shown.map(one).join("") : registerRows(shown, one);
  if (animate) staggerRows(body);
  const total = map.registers.length;
  count.textContent = regs.length === total ? countOf(locale, total, "register") : trans("count.of", { n: countOf(locale, regs.length, "register"), total: total.toLocaleString(LOCALE_TAG[locale]) });
  table.hidden = !regs.length;
  empty.hidden = regs.length > 0;
  pager.hidden = pages < 2;
  pageLabel.textContent = trans("page.of", { page, pages });
  prev.disabled = page <= 1;
  next.disabled = page >= pages;
}

function update() {
  page = 1;
  render();
}

let typing = 0;
q.addEventListener("input", () => {
  clearTimeout(typing);
  typing = window.setTimeout(update, 80);
});
for (const s of [area, access, group, sort]) s?.addEventListener("change", update);
prev.addEventListener("click", () => {
  page--;
  render();
  table.scrollIntoView({ block: "start" });
});
next.addEventListener("click", () => {
  page++;
  render();
  table.scrollIntoView({ block: "start" });
});

body.addEventListener("click", (e) => {
  const target = e.target as HTMLElement;
  const copyBtn = target.closest<HTMLButtonElement>("button.copy");
  if (copyBtn) {
    copy(copyBtn.dataset.copy!, trans("dev.copiedAddress", { n: copyBtn.dataset.copy! }), copyBtn);
    return;
  }
  const nameBtn = target.closest<HTMLButtonElement>("button.reg-name");
  if (!nameBtn || !map) return;
  const tr = nameBtn.closest("tr")!;
  const i = Number(tr.dataset.i);
  const r = map.registers.find((x) => x.i === i);
  if (!r) return;
  if (open.has(i)) {
    open.delete(i);
    tr.classList.remove("open");
    nameBtn.setAttribute("aria-expanded", "false");
    tr.nextElementSibling?.classList.contains("reg-detail") && tr.nextElementSibling.remove();
  } else {
    open.add(i);
    tr.classList.add("open");
    nameBtn.setAttribute("aria-expanded", "true");
    tr.insertAdjacentHTML("afterend", registerDetail(r, addressBase, REGISTER_COLUMNS.length, locale));
  }
});

// A search link from the catalogue (?r=register name) fills the search
const fromSearch = new URLSearchParams(location.search).get("r");
if (fromSearch) q.value = fromSearch;

fetchText()
  .then((t) => {
    map = parseMap(t);
    render(Boolean(q.value));
  })
  .catch(() => {
    count.textContent = trans("dev.registersFail");
  });

// ── raw JSON ──
const HIGHLIGHT_LIMIT = 512 * 1024;
let rawShown = false;

function showRaw() {
  if (rawShown) return;
  rawShown = true;
  const code = $("raw-code")!;
  fetchText()
    .then((t) => {
      if (t.length <= HIGHLIGHT_LIMIT) code.innerHTML = highlightJson(t);
      else code.textContent = t;
      code.classList.add("handoff");
    })
    .catch(() => {
      rawShown = false;
      code.textContent = trans("dev.rawFail");
    });
}

$("raw-copy")!.addEventListener("click", () =>
  fetchText().then(
    (t) => copy(t, trans("dev.copiedMap"), $("raw-copy")!),
    () => toast(trans("dev.fileFail"), true),
  ),
);

// A map downloaded here carries a line about MBMap and Modbench. JSON has no
// comments, so it is an x_ key, which the format leaves to tools. The served
// file stays the one in the repository, so its SHA-256 still matches index.json.
document.querySelectorAll<HTMLAnchorElement>('a[download$=".mbmap.json"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    fetchText()
      .then((t) => {
        const tagged = t.replace("{", () => `{\n  "x_promo": ${JSON.stringify(PROMO)},`);
        // Not added to the page, so this click is not counted a second time
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([tagged], { type: "application/json" }));
        link.download = a.download;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      })
      .catch(() => toast(trans("dev.fileFail"), true));
  }),
);

// Close the download menu on a click elsewhere, on Escape or after a choice.
{
  const more = document.querySelector<HTMLDetailsElement>(".split-more");
  if (more) {
    document.addEventListener("click", (e) => { if (!more.contains(e.target as Node)) more.open = false; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") more.open = false; });
    more.querySelectorAll("a, [data-pdf]").forEach((a) => a.addEventListener("click", () => setTimeout(() => (more.open = false), 50)));
  }
}

// After a download, a note says it started and asks for a coffee. It holds the
// page until it is closed, with its button or with Escape.
{
  const note = $<HTMLDialogElement>("dl-note")!;
  // Closing waits for the animation; with reduced motion there is none.
  const close = () => {
    if (!note.open || note.classList.contains("closing")) return;
    note.classList.add("closing");
    const done = () => (note.close(), note.classList.remove("closing"));
    setTimeout(done, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 230);
  };
  document.querySelectorAll("a[download], [data-pdf]").forEach((a) => a.addEventListener("click", () => note.open || note.showModal()));
  note.querySelector(".dl-close")!.addEventListener("click", close);
  note.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  note.addEventListener("cancel", (e) => (e.preventDefault(), close()));
}

// The PDF is made here and now; its code loads on the first request.
document.querySelector<HTMLButtonElement>("[data-pdf]")?.addEventListener("click", (e) => {
  const b = e.currentTarget as HTMLButtonElement;
  if (b.disabled) return;
  b.disabled = true;
  import("./pdf.ts")
    .then((m) => m.downloadPdf(b.dataset.pdf!, b.dataset.file!, b.dataset.icon))
    .catch(() => toast(trans("dev.fileFail"), true))
    .finally(() => (b.disabled = false));
});

// A link ending in #pdf (llms.txt and the Markdown pages give it) downloads the PDF on arrival.
const pdfFromHash = () => {
  if (location.hash === "#pdf") document.querySelector<HTMLButtonElement>("[data-pdf]")?.click();
};
// On arrival it waits for the download counter's script, which runs after this one.
addEventListener("DOMContentLoaded", pdfFromHash);
addEventListener("hashchange", pdfFromHash);

// The 3D model, where the map has one; its code is loaded only then.
const m3d = document.querySelector<HTMLElement>(".m3d");
if (m3d) import("./model3d.ts").then((m) => m.draw(m3d));

// Folded sections open and close by growing and shrinking. Without this script,
// or with reduced motion, the <details> element just toggles.
const still = matchMedia("(prefers-reduced-motion: reduce)");
document.querySelectorAll<HTMLDetailsElement>("details.fold").forEach((fold) => {
  const summary = fold.querySelector("summary")!;
  let running: Animation | null = null;
  let closing = false;
  summary.addEventListener("click", (e) => {
    if (still.matches) return;
    e.preventDefault();
    const from = fold.offsetHeight;
    running?.cancel();
    const open = !fold.open || closing;
    closing = !open;
    fold.open = true;
    // the chevron turns as soon as the section starts moving
    fold.classList.toggle("closing", closing);
    const shut = summary.offsetHeight + (fold.previousElementSibling ? 1 : 0);
    const to = open ? fold.offsetHeight : shut;
    fold.style.overflow = "hidden";
    running = fold.animate({ height: [`${from}px`, `${to}px`] }, { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    running.onfinish = () => {
      if (closing) fold.open = false;
      closing = false;
      fold.classList.remove("closing");
      fold.style.overflow = "";
      running = null;
    };
  });
});
