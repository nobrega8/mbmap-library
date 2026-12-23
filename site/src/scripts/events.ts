// Events for Google Analytics, pushed to the Tag Manager data layer. Nothing is
// sent anywhere until the visitor accepts cookies and the container loads
// (scripts/consent.ts); before that the pushes only sit in the array.
//
//   map_download     a map file or export was downloaded     format, map
//   modbench_click   a link to Modbench was followed          page_type
//   contribute_click a link to a GitHub issue form or editor  kind, map
//   register_copy    a register address was copied            map
//   search_no_match  a search with no result (after a pause)  query_length
//
// Each one needs a Custom Event trigger and a GA4 Event tag in the container.

type Params = Record<string, string | number>;
const w = window as unknown as { dataLayer?: Record<string, unknown>[] };

function track(event: string, params: Params = {}) {
  (w.dataLayer = w.dataLayer || []).push({ event, ...params });
}

const map = () => document.querySelector<HTMLElement>("[data-map-path]")?.dataset.mapPath ?? location.pathname;
const pageType = () => (location.pathname.includes("/devices/") ? "device" : location.pathname.includes("/guides/") ? "guide" : "other");

document.addEventListener("click", (e) => {
  const target = e.target as HTMLElement;
  const a = target.closest<HTMLAnchorElement>("a[href]");
  if (target.closest("button.copy")) track("register_copy", { map: map() });
  if (!a) return;
  const url = a.href;
  if (a.hasAttribute("download")) {
    const ext = /\.(mbmap\.json|csv|yaml|yml|json)(?:$|\?)/.exec(url)?.[1] ?? "file";
    track("map_download", { format: ext, map: map() });
  } else if (url.includes("github.com/nobrega8/modbench")) {
    track("modbench_click", { page_type: pageType() });
  } else if (/github\.com\/nobrega8\/mbmap-library\/(issues\/new|edit|new)\b/.test(url)) {
    const kind = url.includes("2-map-request") ? "map_request" : url.includes("1-test-report") ? "test_report" : url.includes("/edit/") || url.includes("/new/") ? "edit_or_add" : "problem";
    track("contribute_click", { kind, map: map() });
  }
});

let timer: number | undefined;
document.addEventListener("mb:nomatch", (e) => {
  window.clearTimeout(timer);
  const q = String((e as CustomEvent).detail ?? "");
  if (q.length < 3) return;
  timer = window.setTimeout(() => track("search_no_match", { query_length: q.length }), 1500);
});
