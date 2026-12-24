// A summary of the site for language models and assistants (https://llmstxt.org):
// what it is, how the data is laid out, and where to read it.
import type { APIRoute } from "astro";
import { registry, rawUrl } from "../lib/registry.ts";
import { GUIDES } from "../lib/guides.ts";
import { LINKS, SITE_NAME, TAGLINE } from "../lib/site.ts";
import { pageHref } from "../lib/base.ts";

export const GET: APIRoute = ({ site }) => {
  const { devices, manufacturers, registerCount } = registry();
  const abs = (p: string) => new URL(p, site).href;
  const text = `# ${SITE_NAME}

> ${TAGLINE}. ${devices.length.toLocaleString("en-US")} Modbus device maps from ${manufacturers.length.toLocaleString("en-US")} manufacturers (${registerCount.toLocaleString("en-US")} registers), each one a plain JSON file in the .mbmap format. Public domain (CC0 1.0).

Each device has a page with its register map (addresses, areas, data types, byte and word order, scale, units, access) and the connection defaults. Every device page is also available as Markdown at the same address with ".md" instead of the trailing slash. Maps carry a status: "verified" (tested on a real device), "official" (written from the manufacturer's documentation, not tested) or "unofficial" (from other sources, not tested). Check any map against the manufacturer's documentation before writing to a device.

## Data

- [Device catalogue](${abs(pageHref("/devices"))}): every device, searchable
- [Manufacturers](${abs(pageHref("/manufacturers"))}): devices by manufacturer
- [index.json](${rawUrl("index.json")}): every map with its path, size, SHA-256, status and register count
- [Format specification](${LINKS.spec}): the .mbmap format, version 2
- [JSON Schema](${LINKS.schema})
- [API](${abs(pageHref("/api"))}): search and download maps over HTTP, no key
- [Maps on GitHub](${LINKS.repo}/tree/main/maps)

## Guides

${GUIDES.map((g) => `- [${g.short}](${abs(pageHref(`/guides/${g.slug}`))})`).join("\n")}

## Optional

- [Compatible tools](${abs(pageHref("/compatibility"))})
- [How to contribute a map](${abs(pageHref("/contribute"))})
- [About](${abs(pageHref("/about"))})
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
