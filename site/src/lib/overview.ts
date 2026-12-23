// What a device page says about its map in plain sentences, and which other
// devices have a similar one. Built from the map itself, so every page has
// text of its own (the register table is the same shape on every page).

import { AREAS, modicon, registerCount } from "./mbmap.ts";
import { registry, type Device } from "./registry.ts";
import type { Register } from "./normalize.ts";

const AREA_PLURAL: Record<string, [string, string]> = {
  holding: ["holding register", "holding registers"],
  input: ["input register", "input registers"],
  coil: ["coil", "coils"],
  discrete: ["discrete input", "discrete inputs"],
};
const READ_FUNCTION = { holding: 3, input: 4, coil: 1, discrete: 2 } as const;

const plural = (n: number, [one, many]: [string, string]) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const list = (items: string[]) => (items.length <= 2 ? items.join(" and ") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const hex2 = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");

export interface Overview {
  paragraphs: string[];
  /** Registers that show what the device measures or sets: a few with units first, from different groups */
  keyRegisters: Register[];
  /** A request that reads the first key register */
  example: { register: Register; unitId: number; fn: number; wire: number; quantity: number; hexBytes: string; modicon: string | null } | null;
}

/** Up to `n` registers worth showing: readable, with a unit when the map has them, one per group before a second of any group. */
function pickKeyRegisters(regs: Register[], n: number): Register[] {
  const readable = regs.filter((r) => r.access !== "W" && r.type !== "string" && r.bit == null && r.bits == null);
  const withUnit = readable.filter((r) => r.unit);
  const pool = withUnit.length >= n ? withUnit : [...withUnit, ...readable.filter((r) => !r.unit)];
  const picked: Register[] = [];
  const seenGroups = new Set<string>();
  for (const r of pool) {
    const g = r.group ?? "";
    if (seenGroups.has(g)) continue;
    seenGroups.add(g);
    picked.push(r);
    if (picked.length === n) return picked;
  }
  for (const r of pool) {
    if (!picked.includes(r)) picked.push(r);
    if (picked.length === n) break;
  }
  return picked;
}

export function overview(d: Device): Overview {
  const { info } = d;
  const name = `${info.vendor} ${info.model}`;
  const said = (k: string) => info.stated.includes(k);
  const areas = AREAS.filter((a) => d.areaCounts[a]);
  const areaText = list(areas.map((a) => plural(d.areaCounts[a]!, AREA_PLURAL[a]!)));
  const groups = d.groups.length;
  const paragraphs: string[] = [];

  let first = `The ${name} register map in the MBMap library has ${plural(d.registerCount, ["register", "registers"])}: ${areaText}`;
  first += groups > 1 ? `, in ${groups} groups.` : ".";
  if (info.description) first = `${info.description.replace(/[.\s]+$/, "")}. ${first}`;
  if (info.models.length > 1) first += ` The same map covers ${list(info.models.filter((m) => m !== info.model).slice(0, 6))}.`;
  paragraphs.push(first);

  const link: string[] = [];
  if (said("protocol")) link.push(info.protocol === "tcp" ? "Modbus TCP" : info.protocol === "rtu" ? "Modbus RTU" : "Modbus TCP and RTU");
  const tcp = info.protocol.includes("tcp");
  const rtu = info.protocol.includes("rtu");
  if (said("protocol") || said("unit_id") || said("port") || said("baudrate")) {
    let c = `By default the map assumes ${link.length ? list(link) : tcp && !rtu ? "Modbus TCP" : "Modbus RTU"}`;
    if (rtu && (said("baudrate") || said("parity") || said("databits") || said("stopbits"))) c += ` at ${info.baudrate} baud, ${info.databits}${info.parity}${info.stopbits}`;
    if (tcp && said("port")) c += `${rtu ? " and" : ","} TCP port ${info.port}`;
    if (said("unit_id")) c += `, unit ID ${info.unitId}`;
    c += ". Check these against the device: they are defaults, and a device is often configured differently.";
    paragraphs.push(c);
  }

  const regs = info.registers;
  const wide = regs.filter((r) => (registerCount(r.type, r.length) ?? 1) > 1 && r.type !== "string");
  const writable = regs.filter((r) => r.access !== "R").length;
  let tail = `${writable === 0 ? "Every register is read only" : `${writable.toLocaleString("en-US")} of them can be written`}`;
  if (wide.length) tail += `; ${wide.length.toLocaleString("en-US")} hold 32 or 64-bit values, which need the right byte and word order (this map uses ${info.byteOrder === "big" && info.wordOrder === "big" ? "ABCD" : info.byteOrder === "big" ? "CDAB" : info.wordOrder === "big" ? "BADC" : "DCBA"})`;
  tail += info.addressBase === 1 ? ". Its addresses are counted from 1, so the address on the wire is one less." : ". Its addresses are the ones that go on the wire.";
  paragraphs.push(tail);

  const keyRegisters = pickKeyRegisters(regs, 6);
  const r0 = keyRegisters[0];
  let example: Overview["example"] = null;
  if (r0 && (r0.area === "holding" || r0.area === "input")) {
    const quantity = registerCount(r0.type, r0.length) ?? 1;
    const fn = READ_FUNCTION[r0.area];
    const bytes = [info.unitId, fn, r0.wire >> 8, r0.wire & 0xff, quantity >> 8, quantity & 0xff];
    example = { register: r0, unitId: info.unitId, fn, wire: r0.wire, quantity, hexBytes: bytes.map(hex2).join(" "), modicon: modicon(r0.area, r0.wire) };
  }
  return { paragraphs, keyRegisters, example };
}

// ── similar devices: other makers whose map names the same registers
let index: { names: Set<string>[]; devices: Device[]; byName: Map<string, number[]> } | null = null;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function similarityIndex() {
  if (index) return index;
  const devices = registry().devices;
  const names = devices.map((d) => new Set(d.info.registers.map((r) => norm(r.name)).filter((n) => n.length > 3)));
  const byName = new Map<string, number[]>();
  names.forEach((set, i) => set.forEach((n) => byName.set(n, [...(byName.get(n) ?? []), i])));
  return (index = { names, devices, byName });
}

/** Devices of other manufacturers with many register names in common, best first. */
export function similarDevices(d: Device, max = 6): Device[] {
  const { names, devices, byName } = similarityIndex();
  const self = devices.findIndex((x) => x.path === d.path);
  if (self < 0) return [];
  const mine = names[self]!;
  if (mine.size < 8) return [];
  const shared = new Map<number, number>();
  for (const n of mine) for (const j of byName.get(n) ?? []) if (j !== self) shared.set(j, (shared.get(j) ?? 0) + 1);
  return [...shared]
    .filter(([j, c]) => devices[j]!.vendorSlug !== d.vendorSlug && c >= 8)
    .map(([j, c]) => ({ d: devices[j]!, score: c / (mine.size + names[j]!.size - c) }))
    .filter((x) => x.score >= 0.2)
    .sort((a, b) => b.score - a.score || a.d.url.localeCompare(b.d.url))
    .slice(0, max)
    .map((x) => x.d);
}

