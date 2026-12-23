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

  // A download link, or what takes the file another way (data-track): the raw
  // JSON copied, the file opened on GitHub
  const hit = (e: MouseEvent) => {
    const el = (e.target as Element).closest<HTMLElement>("a[download], [data-track]");
    if (!el) return;
    const format =
      el.dataset.track ?? /\.(mbmap\.json|ha\.yaml|csv|yaml|yml|json)(?:$|\?)/.exec((el as HTMLAnchorElement).href)?.[1] ?? "file";
    // A string body is sent as text/plain, which needs no preflight
    navigator.sendBeacon(`${base}/hit`, JSON.stringify({ map: mapPath, format }));
    count = (count ?? 0) + 1;
    show();
  };
  document.addEventListener("click", hit);
  // A link opened in a new tab with the middle button
  document.addEventListener("auxclick", (e) => {
    if (e.button === 1 && (e.target as Element).closest("a[href]")) hit(e);
  });
}
