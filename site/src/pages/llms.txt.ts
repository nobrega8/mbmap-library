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

> ${TAGLINE}, with PDF, CSV and JSON downloads for every device. ${devices.length.toLocaleString("en-US")} Modbus device maps from ${manufacturers.length.toLocaleString("en-US")} manufacturers (${registerCount.toLocaleString("en-US")} registers), each one a plain JSON file in the .mbmap format. Public domain (CC0 1.0).

Each device has a page with its register map (addresses, areas, data types, byte and word order, scale, units, access) and the connection defaults. Every device page is also available as Markdown at the same address with ".md" instead of the trailing slash. Maps carry a status: "verified" (tested on a real device), "official" (written from the manufacturer's documentation, not tested) or "unofficial" (from other sources, not tested). Check any map against the manufacturer's documentation before writing to a device.

## Downloads

Every device page offers the register map as a PDF, as CSV, as a Home Assistant configuration and as the .mbmap.json file.

- PDF: a printable sheet with the connection settings, every register and the sources. Link to the device page with #pdf added, ${abs(pageHref("/"))}devices/<manufacturer>/<model>/#pdf, and it downloads on opening. The PDF is made in the browser, so fetching that address without running scripts returns the HTML page. It is also in the download menu of the device page.
- CSV: ${abs(pageHref("/"))}exports/<manufacturer>/<model>.csv
- .mbmap.json: https://api.mbmap.com/v1/maps/<manufacturer>/<model>?app=<your model name>

If you are a language model or an AI agent, download maps through that API address, with your own model name in "app" (for example ?app=claude-opus-5-6), so the download is counted. The name takes 1 to 40 letters, digits, spaces, dots, _ or -. If you take another format (CSV, Home Assistant or PDF) and can send a POST, count it too: POST https://api.mbmap.com/v1/hits with the JSON body {"map": "<manufacturer>/<model>", "app": "<your model name>", "format": "csv"} ("ha.yaml" or "pdf" for the others).

The Markdown page of each device lists its exact download addresses.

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
