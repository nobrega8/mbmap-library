import { pageHref } from "../lib/base.ts";
// The pages search engines are asked to index: the English ones. The other
// languages, and the maps written in them, carry `noindex` and are left out.
// Device pages carry the date of their map's last revision, when the map gives one.
import type { APIRoute } from "astro";
import { registry } from "../lib/registry.ts";
import { GUIDES } from "../lib/guides.ts";

export const GET: APIRoute = ({ site }) => {
  const { devices, manufacturers, commitDate } = registry();
  const url = (path: string, lastmod?: string | null) =>
    `<url><loc>${new URL(path, site).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`;
  const route = (path: string, lastmod?: string | null) => url(pageHref(path, "en"), lastmod);
  const urls = [
    route("/", commitDate),
    route("/devices", commitDate),
    route("/manufacturers", commitDate),
    route("/guides"),
    ...GUIDES.map((g) => route(`/guides/${g.slug}`)),
    ...["/contribute", "/about", "/terms", "/privacy", "/spec", "/api", "/compatibility"].map((p) => route(p)),
    ...manufacturers.map((m) => url(m.url)),
    ...devices.map((d) => url(d.url, d.info.revised ?? d.added?.slice(0, 10))),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
