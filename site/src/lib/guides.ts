import { translate, type Key } from "../i18n/index.ts";
import type { Locale } from "../i18n/locales.ts";
// The guides in docs/guides/, in the order the guide list shows them.
import type { IconName } from "./icons.ts";

export interface Guide {
  slug: string;
  /** Short title for lists and navigation */
  short: string;
  icon: IconName;
}

export const GUIDES: Guide[] = [
  { slug: "modbus-address-off-by-one", short: "Addresses off by one", icon: "mapPin" },
  { slug: "byte-and-word-order", short: "Byte and word order", icon: "raw" },
  { slug: "scaling-and-units", short: "Scaling and units", icon: "ruler" },
  { slug: "modbus-reads-zero", short: "Reads 0, 0xFFFF or 0x8000", icon: "ban" },
  { slug: "modbus-timeout-no-response", short: "Timeouts, no response", icon: "timer" },
  { slug: "modbus-crc-error", short: "CRC errors on RS-485", icon: "cable" },
  { slug: "modbus-exception-codes", short: "Exception codes", icon: "warning" },
  { slug: "modbus-function-codes", short: "Function codes and areas", icon: "binary" },
  { slug: "modbus-unit-id-slave-id", short: "Unit ID (slave ID)", icon: "hash" },
  { slug: "modbus-rtu-vs-tcp", short: "RTU, TCP and RS-485", icon: "network" },
  { slug: "how-to-find-a-modbus-register-map", short: "Finding a register map", icon: "fileSearch" },
  { slug: "is-it-safe-to-write-modbus", short: "Writing safely", icon: "shieldCheck" },
];

/** The short title of a guide in a language (key "guide.<slug>"). */
export const guideShort = (slug: string, locale: Locale) => translate(locale, `guide.${slug}` as Key);
