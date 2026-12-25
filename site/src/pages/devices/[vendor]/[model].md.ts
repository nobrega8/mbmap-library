// The page of a device as Markdown, for tools and assistants that read pages:
// a summary, the connection defaults and every register in one table.
import type { APIRoute, GetStaticPaths } from "astro";
import { registry, rawUrl } from "../../../lib/registry.ts";
import { overview } from "../../../lib/overview.ts";
import { AREA_TAG, ACCESS_NAME, hex, typeLabel } from "../../../lib/mbmap.ts";
import { EXPORTS, exportPath } from "../../../lib/exports.ts";
import { href } from "../../../lib/base.ts";
import { SITE_NAME } from "../../../lib/site.ts";

export const getStaticPaths = (() =>
  registry().devices.map((d) => ({
    params: { vendor: d.vendorSlug, model: d.modelSlug },
    props: { path: d.path },
  }))) satisfies GetStaticPaths;

const cell = (v: unknown) => String(v ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");

export const GET: APIRoute = ({ props, site }) => {
  const d = registry().devices.find((x) => x.path === props.path)!;
  const { info } = d;
  const name = `${info.vendor} ${info.model}`;
  const page = new URL(d.url, site).href;
  const ov = overview(d);
  const lines = [
    `# ${name} Modbus register map`,
    "",
    `Source: ${page} (${SITE_NAME}, the open registry for Modbus device maps; CC0 1.0).`,
    `Map file: ${rawUrl(d.path)}`,
    `Status: ${d.status ?? "none stated"}${info.revision ? `, revision ${info.revision}` : ""}.`,
    "",
    ...ov.paragraphs.flatMap((p) => [p, ""]),
    "## Downloads",
    "",
    `- PDF (printable sheet: connection, registers, sources): ${page}#pdf downloads it when opened in a browser (it is made there, so a plain fetch returns the HTML page).`,
    ...EXPORTS.map((f) => `- ${f.label}: ${new URL(href(`/${exportPath(d.path, f.ext)}`), site).href}`),
    `- MBMap JSON: ${new URL(href(`/${d.path}`), site).href}`,
    "",
    "## Connection defaults",
    "",
    `- Protocol: ${info.protocol}`,
    `- Unit ID: ${info.unitId}`,
    ...(info.protocol.includes("tcp") ? [`- TCP port: ${info.port}`] : []),
    ...(info.protocol.includes("rtu") ? [`- Serial: ${info.baudrate} baud, ${info.databits}${info.parity}${info.stopbits}`] : []),
    `- Address base: ${info.addressBase}`,
    `- Byte order: ${info.byteOrder}, word order: ${info.wordOrder}`,
    "",
    `## Registers (${info.registers.length})`,
    "",
    "| Area | Address | Wire | Name | Type | Access | Unit | Scale | Description |",
    "|---|---|---|---|---|---|---|---|---|",
    ...info.registers.map((r) =>
      `| ${AREA_TAG[r.area]} | ${r.address} | ${r.wire} (${hex(r.wire)}) | ${cell(r.name)} | ${typeLabel(r)} | ${ACCESS_NAME[r.access]} | ${cell(r.unit)} | ${r.scale ?? ""} | ${cell(r.description)} |`,
    ),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};
