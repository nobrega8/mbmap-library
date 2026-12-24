// Translations. `t()` falls back to English, so a missing key shows English
// text instead of a hole. Strings may hold {name} placeholders.

import { LOCALE_TAG, type Locale } from "./locales.ts";
import { en } from "./en.ts";
import { pt } from "./pt.ts";
import { zh } from "./zh.ts";
import { hi } from "./hi.ts";
import { es } from "./es.ts";
import { fr } from "./fr.ts";
import { bn } from "./bn.ts";
import { ru } from "./ru.ts";
import { de } from "./de.ts";
import { tr } from "./tr.ts";
import { th } from "./th.ts";
import { hu } from "./hu.ts";
import { id } from "./id.ts";
import { nl } from "./nl.ts";
import { it } from "./it.ts";
import { pl } from "./pl.ts";
import { sv } from "./sv.ts";
import { ro } from "./ro.ts";
import { ja } from "./ja.ts";
import { vi } from "./vi.ts";
import { af } from "./af.ts";
import { ar } from "./ar.ts";
import { fa } from "./fa.ts";
import { ur } from "./ur.ts";
import { km } from "./km.ts";

export type Key = keyof typeof en;
const DICT: Record<Locale, Partial<Record<Key, string>>> = { en, pt, zh, hi, es, fr, bn, ru, de, tr, th, hu, id, nl, it, pl, sv, ro, ja, vi, af, ar, fa, ur, km };

export type Vars = Record<string, string | number>;

export function translate(locale: Locale, key: Key, vars?: Vars): string {
  const s = DICT[locale][key] ?? en[key];
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}

/** A translator bound to a language. */
export function useT(locale: Locale) {
  return (key: Key, vars?: Vars) => translate(locale, key, vars);
}

/**
 * The key of the plural form of a counted noun: base.one, base.many, and for languages that have
 * a third form (Russian and Polish: 1 / 2-4 / 5+; Arabic: 1 / 3-10 / 11+) base.few. A form a language does not define falls back to
 * "many".
 */
export function pluralKey(locale: Locale, n: number, base: string): Key {
  let form = n === 1 ? "one" : "many";
  if (locale === "ar") {
    // Arabic: 3–10 (and 0, 2) take the plural, 11–99 the accusative singular, round hundreds the plain singular.
    const r = new Intl.PluralRules(locale).select(n);
    form = r === "one" || r === "other" ? "one" : r === "many" ? "many" : "few";
  }
  if (locale === "ru" || locale === "pl") {
    const r = new Intl.PluralRules(locale).select(n);
    form = r === "one" || r === "few" ? r : "many";
  }
  const key = `${base}.${form}` as Key;
  return DICT[locale][key] !== undefined || en[key] !== undefined ? key : (`${base}.many` as Key);
}

/** "3 devices": the noun is a key with "one" and "many" forms (key.one, key.many; Russian, Polish and Arabic also key.few). */
export function count(locale: Locale, n: number, base: string): string {
  const num = n.toLocaleString(LOCALE_TAG[locale]);
  // Chinese and Japanese put no space between the number and the measure word.
  return `${num}${locale === "zh" || locale === "ja" ? "" : " "}${translate(locale, pluralKey(locale, n, base))}`;
}

/** The dictionary of a language as it goes to the browser scripts. */
export function clientStrings(locale: Locale, keys: readonly Key[]): Record<string, string> {
  return Object.fromEntries(keys.map((k) => [k, translate(locale, k)]));
}
