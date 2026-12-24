// A map as a PDF, drawn in the browser when asked for: nothing is built or
// stored for the other 900-odd maps, and jsPDF and Inter load only now.
// The document is in English, like the data it holds.

import { jsPDF } from "jspdf";
import { autoTable, type RowInput } from "jspdf-autotable";
import regular from "@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf?url";
import semibold from "@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf?url";
import logo from "../assets/mbmap-logo.svg?raw";
import { protocolName } from "../i18n/labels.ts";
import { AREA_TAG, typeLabel } from "../lib/mbmap.ts";
import { parseMap, type Register } from "../lib/normalize.ts";

type RGB = [number, number, number];
// The site's light tokens (modbench.css)
const INK: RGB = [23, 23, 23];
const MUTED: RGB = [92, 92, 96];
const FAINT: RGB = [142, 142, 147];
const EDGE: RGB = [226, 226, 230];
const SUNKEN: RGB = [242, 242, 245];
const LINK: RGB = [20, 90, 200];
const STATUS = { verified: "Verified on a device", official: "From the manufacturer's documentation", unofficial: "Unofficial source" };
/** Height of a group's title, in mm */
const BAND = 6;
const REPO = "https://github.com/nobrega8/mbmap-library";

/** Inter has no CJK: fullwidth punctuation becomes its ASCII twin, and the
    private-use characters some manuals carry are dropped. */
const clean = (s: string) =>
  s
    .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/、/g, ", ")
    .replace(/[\uE000-\uF8FF]/g, "");

async function base64(url: string): Promise<string> {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** The logo in white, as a PNG: jsPDF draws no SVG. */
async function logoPng(): Promise<string> {
  const svg = logo.replace(/<\?xml[^>]*>/, "").replace('fill="#171717"', 'fill="#ffffff" width="192" height="192"');
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  canvas.getContext("2d")!.drawImage(img, 0, 0, 192, 192);
  return canvas.toDataURL("image/png");
}

export async function downloadPdf(mapUrl: string, fileName: string): Promise<void> {
  const [text, r400, r600, mark] = await Promise.all([
    fetch(mapUrl).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    }),
    base64(regular),
    base64(semibold),
    logoPng(),
  ]);
  const info = parseMap(text);
  const page = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href;
  const site = new URL(page).origin;

  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  for (const [file, data, style] of [["Inter-400.ttf", r400, "normal"], ["Inter-600.ttf", r600, "bold"]] as const) {
    doc.addFileToVFS(file, data);
    doc.addFont(file, "Inter", style);
  }
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 14;
  let y = 0;

  const write = (s: string, size: number, color: RGB, bold = false, gap = 1.5) => {
    doc.setFont("Inter", bold ? "bold" : "normal").setFontSize(size).setTextColor(...color);
    const step = size * 0.46;
    for (const line of doc.splitTextToSize(clean(s), W - 2 * M) as string[]) {
      if (y + step > H - 18) {
        doc.addPage();
        y = M + 4;
      }
      doc.text(line, M, y);
      y += step;
    }
    y += gap;
  };
  const link = (label: string, url: string, x: number, at: number, color: RGB = LINK) => {
    doc.setTextColor(...color);
    doc.textWithLink(label, x, at, { url });
  };

  // Header band: the logo and the site, both linked
  doc.setFillColor(...INK).rect(0, 0, W, 20, "F");
  doc.addImage(mark, "PNG", M, 5, 10, 10);
  doc.link(M, 5, 36, 10, { url: site });
  doc.setFont("Inter", "bold").setFontSize(14).setTextColor(255, 255, 255).text("MBMap", M + 12.5, 12.6);
  doc.setFont("Inter", "normal").setFontSize(9);
  link(new URL(site).host, site, W - M - doc.getTextWidth(new URL(site).host), 12, [255, 255, 255]);

  y = 31;
  write(info.vendor, 12, MUTED, false, 3.5);
  write(info.model, 22, INK, true, 2);
  if (info.description) write(info.description, 10, MUTED, false, 2);
  const facts = [
    info.status && STATUS[info.status],
    `${info.registers.length} registers`,
    info.revision && `revision ${info.revision}`,
    info.firmware && `firmware ${info.firmware}`,
  ].filter(Boolean);
  write(facts.join("  ·  "), 9, INK, true, 1);
  const others = info.models.filter((m) => m !== info.model);
  if (others.length) write(`Also covers: ${others.join(", ")}`, 8.5, MUTED, false, 1);
  doc.setFont("Inter", "normal").setFontSize(9);
  y += 2;
  link("Open this map on MBMap", page, M, y);
  link("Download the .mbmap.json", new URL(mapUrl, location.href).href.replace(location.origin, site), M + 46, y);
  link("Report a problem", `${REPO}/issues/new/choose`, M + 96, y);
  y += 5;

  const order = (o: string) => (o === "little" ? "low first" : "high first");
  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M },
    theme: "plain",
    styles: { font: "Inter", fontSize: 8, cellPadding: 1.6, textColor: INK },
    headStyles: { fontStyle: "normal", textColor: MUTED, fillColor: SUNKEN },
    bodyStyles: { fontStyle: "bold", fillColor: SUNKEN, fontSize: 10 },
    head: [["Protocol", "Unit ID", "TCP port", "Serial", "Bytes", "Words", "Addresses"]],
    body: [[protocolName("en", info.protocol), info.unitId, info.port, `${info.baudrate} ${info.databits}${info.parity}${info.stopbits}`, order(info.byteOrder), order(info.wordOrder), `${info.addressBase}-based`].map(String)],
  });
  const after = () => (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  y = after() + 5;
  write("Connection values not stated by the map are MBMap's defaults: the device may be configured differently.", 7.5, FAINT, false, 3);

  // Registers, under their groups and in the map's order
  // A group's title is drawn in space above its first register, inside that
  // row, so that a page never ends on a title alone.
  const rows: RowInput[] = [];
  const titles = new Map<number, string>();
  let group: string | undefined;
  for (const r of info.registers as Register[]) {
    if (r.group !== group) {
      group = r.group;
      if (group) titles.set(rows.length, clean(group));
    }
    const extra = [
      r.description,
      r.enumTable?.map(([k, v]) => `${k} = ${v}`).join("; "),
      r.writeMin != null || r.writeMax != null ? `Write range: ${r.writeMin ?? "…"} to ${r.writeMax ?? "…"}` : "",
    ].filter((s) => s && s !== r.name);
    const scale = [r.scaleFactor ? `× ${r.scaleFactor}` : r.scale != null && r.scale !== 1 ? `× ${r.scale}` : "", r.offset ? `+ ${r.offset}` : ""].join(" ").trim();
    rows.push([`${AREA_TAG[r.area]} ${r.address}`, clean([r.name, ...extra].join("\n")), typeLabel(r).replace("–", "-"), clean(scale), clean(r.unit ?? ""), r.access]);
  }
  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M, top: M, bottom: 16 },
    theme: "plain",
    styles: { font: "Inter", fontSize: 7.5, cellPadding: 1.4, textColor: INK, lineColor: EDGE, lineWidth: { bottom: 0.1 }, overflow: "linebreak" },
    headStyles: { fontStyle: "bold", fillColor: INK, textColor: [255, 255, 255] },
    columnStyles: {
      0: { cellWidth: 21, font: "courier" },
      2: { cellWidth: 27, font: "courier" },
      3: { cellWidth: 16 },
      4: { cellWidth: 14 },
      5: { cellWidth: 13 },
    },
    head: [["Address", "Name", "Type", "Scale", "Unit", "Access"]],
    body: rows,
    didParseCell: (data) => {
      if (data.section === "body" && titles.has(data.row.index)) data.cell.styles.cellPadding = { top: BAND + 1.4, bottom: 1.4, left: 1.4, right: 1.4 };
    },
    didDrawCell: (data) => {
      const title = data.section === "body" && data.column.index === 0 && titles.get(data.row.index);
      if (!title) return;
      doc.setFillColor(...SUNKEN).rect(M, data.cell.y, W - 2 * M, BAND, "F");
      doc.setFont("Inter", "bold").setFontSize(7.5).setTextColor(...INK).text(title, M + 1.4, data.cell.y + 4.1);
    },
    rowPageBreak: "avoid",
  });
  y = after() + 8;

  if (info.sources.length || info.notes.length) {
    write("Sources and notes", 11, INK, true, 2);
    for (const s of info.sources) {
      write([s.title, s.version, s.date, s.accessed && `accessed ${s.accessed}`].filter(Boolean).join(" · "), 8.5, INK, false, 0.5);
      if (s.url) {
        doc.setFontSize(8);
        link(s.url.length > 110 ? `${s.url.slice(0, 107)}...` : s.url, s.url, M, y);
        y += 5;
      }
    }
    for (const n of info.notes) write(n, 8.5, MUTED, false, 1.5);
  }

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...EDGE).setLineWidth(0.2).line(M, H - 12, W - M, H - 12);
    doc.setFont("Inter", "normal").setFontSize(7.5);
    link(clean(`${info.vendor} ${info.model} on MBMap`), page, M, H - 7.5);
    doc.setTextColor(...FAINT).text("Check against the manufacturer's documentation before writing to a device.", W / 2, H - 7.5, { align: "center" });
    doc.text(`${i} / ${pages}`, W - M, H - 7.5, { align: "right" });
  }
  doc.setProperties({ title: `${info.vendor} ${info.model}: Modbus register map`, creator: "MBMap", subject: page });
  doc.save(fileName);
}
