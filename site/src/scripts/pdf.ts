// A map as a PDF, drawn in the browser when asked for: nothing is built or
// stored for the other 900-odd maps, and jsPDF and Inter load only now.
// The document is in English, like the data it holds.

import { jsPDF } from "jspdf";
import { autoTable, type CellHookData, type RowInput } from "jspdf-autotable";
import regular from "@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf?url";
import semibold from "@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf?url";
import logo from "../assets/mbmap-logo.svg?raw";
import { protocolName } from "../i18n/labels.ts";
import { href } from "../lib/base.ts";
import { AREA_TAG, IDENTIFY_FUNCTION, OBJECT_NAME, ROLE_INFO, typeLabel } from "../lib/mbmap.ts";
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
/** Corner radius of cards and of table heads, in mm, as the site rounds its own */
const CARD = 3;
const CHIP = 1.8;
const REPO = "https://github.com/nobrega8/mbmap-library";
const MODBENCH_URL = "https://github.com/nobrega8/modbench";

/** Inter has no CJK: fullwidth punctuation becomes its ASCII twin, and the
    private-use characters some manuals carry are dropped. */
const clean = (s: string) =>
  s
    .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/、/g, ", ")
    .replace(/[\uE000-\uF8FF]/g, "");

/** The parts of the file that the site's own model of a map leaves out. */
type Enum = string | Record<string, string> | undefined;
interface Raw {
  enums?: Record<string, Record<string, string>>;
  sentinels?: Record<string, Record<string, string>>;
  function_reads?: { name: string; function: number; description?: string; fields: { name: string; bit?: number; bits?: number; enum?: Enum; description?: string }[] }[];
  x_alias?: string;
  registers: {
    read_alone?: boolean;
    read_group?: string;
    parts?: { name: string; offset?: number; length?: number; type?: string; bit?: number; bits?: number; enum?: Enum; description?: string }[];
  }[];
}

const FUNCTION_READ: Record<number, string> = { 7: "Read Exception Status" };
const pairs = (t: Record<string, string> | [string, string][] | undefined) =>
  (Array.isArray(t) ? t : Object.entries(t ?? {}).sort((a, b) => Number(a[0]) - Number(b[0]))).map(([k, v]) => `${k} = ${v}`).join("; ");
const bitRange = (bit: number, bits = 1) => (bits > 1 ? `bits ${bit}-${bit + bits - 1}` : `bit ${bit}`);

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

/** An icon of the site (ICO, SVG, PNG…) as a square PNG, or nothing if the
    browser cannot read it: the document is complete without it. */
async function iconPng(url?: string): Promise<string | null> {
  if (!url) return null;
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    return null;
  }
  const SIZE = 192;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  // An SVG may state no size of its own: it then fills the square
  const w = img.naturalWidth || SIZE;
  const h = img.naturalHeight || SIZE;
  const k = SIZE / Math.max(w, h);
  canvas.getContext("2d")!.drawImage(img, (SIZE - w * k) / 2, (SIZE - h * k) / 2, w * k, h * k);
  return canvas.toDataURL("image/png");
}

export async function downloadPdf(mapUrl: string, fileName: string, vendorIcon?: string): Promise<void> {
  const [text, r400, r600, mark, maker, modbench] = await Promise.all([
    fetch(mapUrl).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    }),
    base64(regular),
    base64(semibold),
    logoPng(),
    iconPng(vendorIcon),
    iconPng(href("/img/modbench-icon.svg")),
  ]);
  const info = parseMap(text);
  const raw = JSON.parse(text.replace(/^\uFEFF/, "")) as Raw;
  const enumText = (e: Enum) => pairs(typeof e === "string" ? raw.enums?.[e] : e);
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
  if (maker) {
    doc.addImage(maker, "PNG", M, y - 4.6, 6, 6);
    doc.setFont("Inter", "normal").setFontSize(12).setTextColor(...MUTED).text(clean(info.vendor), M + 8, y);
    y += 12 * 0.46 + 3.5;
  } else write(info.vendor, 12, MUTED, false, 3.5);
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
  if (raw.x_alias) write(`Also sold as: ${raw.x_alias}`, 8.5, MUTED, false, 1);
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
    headStyles: { fontStyle: "normal", textColor: MUTED },
    bodyStyles: { fontStyle: "bold", fontSize: 10 },
    willDrawCell: (data) => {
      // Drawn once, before the first cell, so that no text is painted over
      if (data.section !== "head" || data.column.index !== 0) return;
      const height = data.row.height + data.table.body[0]!.height;
      doc.setFillColor(...SUNKEN).roundedRect(M, data.cell.y, W - 2 * M, height, CARD, CARD, "F");
    },
    head: [["Protocol", "Unit ID", "TCP port", "Serial", "Bytes", "Words", "Addresses"]],
    body: [[protocolName("en", info.protocol), info.unitId, info.port, `${info.baudrate} ${info.databits}${info.parity}${info.stopbits}`, order(info.byteOrder), order(info.wordOrder), `${info.addressBase}-based`].map(String)],
  });
  const after = () => (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  y = after() + 5;
  write("Connection values not stated by the map are MBMap's defaults: the device may be configured differently.", 7.5, FAINT, false, 1);
  if (info.maxReadRegisters < 125) write(`This device answers at most ${info.maxReadRegisters} registers in one request.`, 8.5, INK, true, 1);
  y += 2;

  // Contents: the sections of the document and, under the registers, the table's
  // groups. Their lines are reserved here, ahead of the text, and written at the
  // end, when the page of each is known.
  type Entry = { key: string; title: string; page: number; x: number; y: number; w: number };
  const contents: Entry[] = [];
  const targets = new Map<string, { page: number; y: number }>();
  const anchor = (key: string, at = y) => {
    if (!targets.has(key)) targets.set(key, { page: doc.getCurrentPageInfo().pageNumber, y: at });
  };
  const readTitle = (read: NonNullable<Raw["function_reads"]>[number]) => `${read.name}: FC${String(read.function).padStart(2, "0")} ${FUNCTION_READ[read.function] ?? ""}`.trim();
  const identifyFn = info.identify && IDENTIFY_FUNCTION[info.identify.func]!;
  const identifyTitle = identifyFn ? `Identity from the device: ${identifyFn.code} ${identifyFn.name}` : "";
  const sections = [
    info.registers.some((r) => r.role) && "Identity registers",
    identifyTitle,
    ...(raw.function_reads ?? []).map(readTitle),
    raw.sentinels && "Values that mean no data",
    info.registers.length && "Registers",
    (info.sources.length || info.notes.length) && "Sources and notes",
  ].filter(Boolean) as string[];
  // A group that comes back further down the table is listed once, where it starts
  const groups = [...new Set(info.registers.map((r) => r.group).filter(Boolean) as string[])];
  const LINE = 4.6;
  const newPage = () => {
    doc.addPage();
    y = M + 4;
  };
  const place = (key: string, title: string, x: number, at: number, w: number) => contents.push({ key, title, page: doc.getCurrentPageInfo().pageNumber, x, y: at, w });
  if (sections.length + groups.length > 1) {
    if (y > H - 45) newPage();
    write("Contents", 11, INK, true, 2);
    for (const title of sections) {
      if (y > H - 20) newPage();
      place(title, title, M, y, W - 2 * M);
      y += LINE;
      if (title !== "Registers") continue;
      // The groups, in two columns read down and then across
      const col = (W - 2 * M - 6) / 2;
      for (let i = 0; i < groups.length; ) {
        if (y > H - 20) newPage();
        const room = Math.floor((H - 20 - y) / LINE) + 1;
        const rows = Math.min(room, Math.ceil((groups.length - i) / 2));
        groups.slice(i, i + 2 * rows).forEach((g, k) => place(`group:${g}`, g, M + 5 + Math.floor(k / rows) * (col + 1), y + (k % rows) * LINE, col - 5));
        y += rows * LINE;
        i += 2 * rows;
      }
    }
    y += 5;
  }

  /** A small titled table for what is not a register: identity, FC07, no-data values. */
  const block = (title: string, note: string, head: string[], body: string[][]) => {
    // The title, its note, the head and a first row stay on one page
    if (y > H - 50) {
      doc.addPage();
      y = M + 4;
    }
    anchor(title, y - 4);
    write(title, 11, INK, true, 1);
    if (note) write(note, 8, MUTED, false, 1);
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M, top: M, bottom: 16 },
      theme: "plain",
      styles: { font: "Inter", fontSize: 7.5, cellPadding: 1.4, textColor: INK, lineColor: EDGE, lineWidth: { bottom: 0.1 } },
      headStyles: { fontStyle: "bold", fillColor: false, textColor: MUTED, lineWidth: 0 },
      willDrawCell: headStrip(SUNKEN),
      head: [head],
      body: body.map((row) => row.map(clean)),
      rowPageBreak: "avoid",
    });
    y = after() + 7;
  };
  /** A table's head row as one rounded strip, drawn before its first cell. */
  const headStrip = (color: RGB) => (data: CellHookData) => {
    if (data.section === "head" && data.column.index === 0) doc.setFillColor(...color).roundedRect(M, data.cell.y, W - 2 * M, data.row.height, CHIP, CHIP, "F");
  };
  const role = (name?: string) => (name ? (ROLE_INFO[name]?.label ?? name) : "");

  const roled = info.registers.filter((r) => r.role);
  if (roled.length)
    block("Identity registers", "Read these to check that the map fits the connected device.", ["Role", "Register", "Address", "Type", "Values"],
      roled.map((r) => [role(r.role), r.name, `${AREA_TAG[r.area]} ${r.address}`, typeLabel(r), pairs(r.enumTable)]));
  if (info.identify) {
    block(identifyTitle, "Answered by unit ID, not by a register address.", ["Role", "Field", "Where", "Values"],
      info.identify.fields.map((f) => [
        role(f.role),
        f.name,
        f.object != null
          ? `Object ${f.object}${OBJECT_NAME[f.object] ? ` (${OBJECT_NAME[f.object]})` : ""}`
          : `Byte ${f.offset}, ${f.type ?? "?"}${f.length != null ? ` × ${f.length}` : ""}`,
        pairs(f.enumTable),
      ]));
  }
  for (const read of raw.function_reads ?? []) {
    block(readTitle(read), [read.description, "Read only; not a register."].filter(Boolean).join(". "), ["Bits", "Name", "Values"],
      read.fields.map((f) => [f.bit == null ? "whole byte" : bitRange(f.bit, f.bits), [f.name, f.description].filter(Boolean).join("\n"), enumText(f.enum)]));
  }
  if (raw.sentinels)
    block("Values that mean no data", "A register holding one of these raw values has no reading.", ["Type", "Raw value", "Meaning"],
      Object.entries(raw.sentinels).flatMap(([type, values]) => Object.entries(values).map(([value, meaning]) => [type, value, meaning])));
  if (info.registers.length && y > H - 45) {
    doc.addPage();
    y = M + 4;
  }

  // Registers, under their groups and in the map's order
  // A group's title is drawn in space above its first register, inside that
  // row, so that a page never ends on a title alone.
  const details = (r: Register): string[] => {
    const more = raw.registers[r.i]!;
    const lines = [
      r.role ? `Identity: ${role(r.role).toLowerCase()}` : "",
      r.reference != null ? `Reference value (raw): ${r.reference}` : "",
      r.firmwareMin || r.firmwareMax ? `Firmware: ${[r.firmwareMin && `from ${r.firmwareMin}`, r.firmwareMax && `up to ${r.firmwareMax}`].filter(Boolean).join(", ")}` : "",
      more.read_alone ? "Read in a request of its own." : "",
      more.read_group && !more.read_alone ? `Read only together with the "${more.read_group}" group.` : "",
      r.comment ?? "",
    ];
    if (more.parts?.length) {
      const bitFields = more.parts[0]!.bit != null;
      lines.push(bitFields ? "Fields of this word (write the whole word, FC16):" : "Parts of this block (write the whole block, FC16):");
      for (const p of more.parts) {
        const at = bitFields ? bitRange(p.bit!, p.bits) : `offset ${p.offset}, ${(p.type ?? "string") === "string" ? `${p.length} registers` : p.type}`;
        lines.push(`• ${at}: ${[p.name, p.description, enumText(p.enum)].filter(Boolean).join(" · ")}`);
      }
    }
    return lines;
  };
  const rows: RowInput[] = [];
  const titles = new Map<number, string>();
  let group: string | undefined;
  for (const r of info.registers as Register[]) {
    if (r.group !== group) {
      group = r.group;
      if (group) titles.set(rows.length, group);
    }
    const extra = [
      r.description,
      r.enumTable?.map(([k, v]) => `${k} = ${v}`).join("; "),
      r.writeMin != null || r.writeMax != null ? `Write range: ${r.writeMin ?? "…"} to ${r.writeMax ?? "…"}` : "",
      ...details(r),
    ].filter((s) => s && s !== r.name);
    const scale = [r.scaleFactor ? `× ${r.scaleFactor}` : r.scale != null && r.scale !== 1 ? `× ${r.scale}` : "", r.offset ? `+ ${r.offset}` : ""].join(" ").trim();
    rows.push([`${AREA_TAG[r.area]} ${r.address}`, clean([r.name, ...extra].join("\n")), typeLabel(r).replace("–", "-"), clean(scale), clean(r.unit ?? ""), r.access]);
  }
  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M, top: M, bottom: 16 },
    theme: "plain",
    styles: { font: "Inter", fontSize: 7.5, cellPadding: 1.4, textColor: INK, lineColor: EDGE, lineWidth: { bottom: 0.1 }, overflow: "linebreak" },
    headStyles: { fontStyle: "bold", fillColor: false, textColor: [255, 255, 255], lineWidth: 0 },
    willDrawCell: headStrip(INK),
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
      if (data.section === "body" && data.column.index === 0) {
        if (data.row.index === 0) anchor("Registers", data.cell.y - 8);
        const starts = titles.get(data.row.index);
        if (starts) anchor(`group:${starts}`, data.cell.y - 8);
      }
      const title = data.section === "body" && data.column.index === 0 && titles.get(data.row.index);
      if (!title) return;
      doc.setFillColor(...SUNKEN).roundedRect(M, data.cell.y + 0.6, W - 2 * M, BAND - 0.6, CHIP, CHIP, "F");
      doc.setFont("Inter", "bold").setFontSize(7.5).setTextColor(...INK).text(clean(title), M + 2, data.cell.y + 4.4);
    },
    rowPageBreak: "avoid",
  });
  y = after() + 8;

  if (info.sources.length || info.notes.length) {
    if (y > H - 30) newPage();
    anchor("Sources and notes", y - 4);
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

  // The document ends with Modbench, which opens the file it describes
  const AD = 30;
  if (y + AD > H - 18) {
    doc.addPage();
    y = M + 4;
  } else y += 4;
  doc.setFillColor(...SUNKEN).roundedRect(M, y, W - 2 * M, AD, CARD, CARD, "F");
  const left = modbench ? M + 26 : M + 6;
  if (modbench) doc.addImage(modbench, "PNG", M + 6, y + 8, 14, 14);
  doc.setFont("Inter", "bold").setFontSize(12).setTextColor(...INK).text("Open this map in Modbench and start reading", left, y + 9);
  doc.setFont("Inter", "normal").setFontSize(8.5).setTextColor(...MUTED);
  doc.text(
    doc.splitTextToSize("A free Modbus TCP/RTU client for Windows, Linux and macOS. It downloads this registry directly and reads and writes a device by register name.", W - M - 6 - left) as string[],
    left,
    y + 14.5,
  );
  doc.setFont("Inter", "bold").setFontSize(9);
  link("Get Modbench", MODBENCH_URL, left, y + 25.5);
  doc.link(M, y, W - 2 * M, AD, { url: MODBENCH_URL });

  for (const e of contents) {
    const to = targets.get(e.key);
    if (!to) continue;
    doc.setPage(e.page);
    const sub = e.key.startsWith("group:");
    doc.setFont("Inter", sub ? "normal" : "bold").setFontSize(sub ? 8 : 8.5).setTextColor(...(sub ? MUTED : INK));
    const [first = "", ...more] = doc.splitTextToSize(clean(e.title), e.w - 10) as string[];
    doc.text(more.length ? `${first.trimEnd()}…` : first, e.x, e.y);
    doc.text(String(to.page), e.x + e.w, e.y, { align: "right" });
    doc.link(e.x, e.y - 3.2, e.w, LINE, { pageNumber: to.page, magFactor: "XYZ", top: Math.max(0, to.y), left: 0, zoom: 0 });
  }

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...EDGE).setLineWidth(0.2).line(M, H - 13.5, W - M, H - 13.5);
    doc.setFont("Inter", "normal").setFontSize(7.5);
    link(clean(`${info.vendor} ${info.model} on MBMap`), page, M, H - 9);
    doc.setTextColor(...FAINT).text("Check against the manufacturer's documentation before writing to a device.", M, H - 5);
    doc.text(`${i} / ${pages}`, W - M, H - 9, { align: "right" });
  }
  doc.setProperties({ title: `${info.vendor} ${info.model}: Modbus register map`, creator: "MBMap", subject: page });
  doc.save(fileName);
}
