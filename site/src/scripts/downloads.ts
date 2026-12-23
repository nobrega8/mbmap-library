export {};
// Shows how often a map was downloaded and counts each download. Sends the map
// and the format only, without cookies, so it does not wait for consent.
const chip = document.querySelector<HTMLElement>("[data-downloads-url]");
const mapPath = document.querySelector<HTMLElement>("[data-map-path]")?.dataset.mapPath;

if (chip && mapPath) {
  const base = chip.dataset.downloadsUrl!;
  const out = chip.querySelector<HTMLElement>("span")!;
  let count: number | undefined;

  const show = () => {
    if (!count) return;
    const n = new Intl.NumberFormat(document.documentElement.lang).format(count);
    const rule = new Intl.PluralRules(document.documentElement.lang).select(count);
    const text = count === 1 ? chip.dataset.one! : rule === "few" ? chip.dataset.few! : chip.dataset.many!;
    out.textContent = text.replace("{n}", n);
    chip.hidden = false;
  };

  fetch(`${base}/count?map=${encodeURIComponent(mapPath)}`, { credentials: "omit" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { count?: number } | null) => {
      count = d?.count;
      show();
    })
    .catch(() => {});

  document.addEventListener("click", (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[download]");
    if (!a) return;
    const format = /\.(mbmap\.json|csv|yaml|yml|json)(?:$|\?)/.exec(a.href)?.[1] ?? "file";
    // A string body is sent as text/plain, which needs no preflight
    navigator.sendBeacon(`${base}/hit`, JSON.stringify({ map: mapPath, format }));
    count = (count ?? 0) + 1;
    show();
  });
}
