// The download counter (site/workers/downloads). Empty, the default, switches it off:
// nothing is shown and nothing is sent.
export const DOWNLOADS_URL: string = (import.meta.env.PUBLIC_DOWNLOADS_URL ?? "").trim().replace(/\/+$/, "");

export interface Counts {
  total: number;
  /** by "vendor/model", the map's path without maps/ and .mbmap.json */
  maps: Map<string, number>;
}

let counts: Promise<Counts> | null = null;

/** The counts of every map, asked once per page. */
export function loadCounts(): Promise<Counts> {
  counts ??= fetch(`${DOWNLOADS_URL}/counts`, { credentials: "omit" })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<{ total: number; maps: Record<string, number> }>;
    })
    .then((d) => ({
      total: d.total,
      maps: new Map(Object.entries(d.maps).map(([path, n]) => [path.replace(/^maps\/|\.mbmap\.json$/g, ""), n])),
    }));
  counts.catch(() => (counts = null));
  return counts;
}
