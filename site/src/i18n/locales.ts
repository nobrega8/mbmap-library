// The languages of the site. English is the default and lives at the root
// of the site; every other locale lives under its own prefix (/pt/, /zh/, /hi/, /es/, /fr/, /bn/, /ru/, /de/, /tr/, /th/, /hu/, /id/, /nl/, /it/, /pl/, /sv/, /ro/, /ja/, /vi/, /af/, /ar/, /fa/, /ur/, /km/).
// Imports nothing, so the build and the browser scripts can share it.

export const LOCALES = ["en", "pt", "zh", "hi", "es", "fr", "bn", "ru", "de", "tr", "th", "hu", "id", "nl", "it", "pl", "sv", "ro", "ja", "vi", "af", "ar", "fa", "ur", "km"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Languages written from right to left. */
export const RTL_LOCALES: readonly string[] = ["ar", "fa", "ur"];

/** Name of each language in that language, for the switcher. */
export const LOCALE_NAME: Record<Locale, string> = {
  en: "English",
  pt: "Português",
  zh: "简体中文",
  hi: "हिन्दी",
  es: "Español",
  fr: "Français",
  bn: "বাংলা",
  ru: "Русский",
  de: "Deutsch",
  tr: "Türkçe",
  th: "ไทย",
  hu: "Magyar",
  id: "Bahasa Indonesia",
  nl: "Nederlands",
  it: "Italiano",
  pl: "Polski",
  sv: "Svenska",
  ro: "Română",
  ja: "日本語",
  vi: "Tiếng Việt",
  af: "Afrikaans",
  ar: "العربية",
  fa: "فارسی",
  ur: "اردو",
  km: "ខ្មែរ",
};

/** The order of the switcher: English, then the others by the name shown (Latin script first, then each other script). */
export const MENU_LOCALES: readonly Locale[] = [
  DEFAULT_LOCALE,
  ...LOCALES.filter((l) => l !== DEFAULT_LOCALE).sort((a, b) => LOCALE_NAME[a].localeCompare(LOCALE_NAME[b], "en")),
];

/** BCP 47 tag for `lang`, Open Graph and date formatting. */
export const LOCALE_TAG: Record<Locale, string> = {
  en: "en-GB",
  pt: "pt-PT",
  zh: "zh-CN",
  hi: "hi-IN",
  es: "es-ES",
  fr: "fr-FR",
  bn: "bn-BD",
  ru: "ru-RU",
  de: "de-DE",
  tr: "tr-TR",
  th: "th-TH",
  hu: "hu-HU",
  id: "id-ID",
  nl: "nl-NL",
  it: "it-IT",
  pl: "pl-PL",
  sv: "sv-SE",
  ro: "ro-RO",
  ja: "ja-JP",
  vi: "vi-VN",
  af: "af-ZA",
  ar: "ar",
  fa: "fa-IR-u-ca-gregory-nu-latn",
  ur: "ur-PK-u-ca-gregory-nu-latn",
  km: "km-KH",
};

/** The `hreflang` of a language: its tag without the `-u-` formatting options, which search engines reject. */
export const hreflang = (l: Locale): string => LOCALE_TAG[l].split("-u-")[0]!;

export const OG_LOCALE: Record<Locale, string> = {
  en: "en_GB",
  pt: "pt_PT",
  zh: "zh_CN",
  hi: "hi_IN",
  es: "es_ES",
  fr: "fr_FR",
  bn: "bn_BD",
  ru: "ru_RU",
  de: "de_DE",
  tr: "tr_TR",
  th: "th_TH",
  hu: "hu_HU",
  id: "id_ID",
  nl: "nl_NL",
  it: "it_IT",
  pl: "pl_PL",
  sv: "sv_SE",
  ro: "ro_RO",
  ja: "ja_JP",
  vi: "vi_VN",
  af: "af_ZA",
  ar: "ar_AR",
  fa: "fa_IR",
  ur: "ur_PK",
  km: "km_KH",
};

/** The flag shown next to each language: the file name in site/assets/flags/ (served at /library/assets/flags/<name>.png). */
export const LOCALE_FLAG: Record<Locale, string> = {
  en: "united-kingdom",
  pt: "portugal",
  zh: "china",
  hi: "india",
  es: "spain",
  fr: "france",
  bn: "bangladesh",
  ru: "russia",
  de: "germany",
  tr: "turkey",
  th: "thailand",
  hu: "hungary",
  id: "indonesia",
  nl: "netherlands",
  it: "italy",
  pl: "poland",
  sv: "sweden",
  ro: "romania",
  ja: "japan",
  vi: "vietnam",
  af: "south-africa",
  ar: "saudi-arabia",
  fa: "iran",
  ur: "pakistan",
  km: "cambodia",
};

/** Languages that have the long prose pages (About, Contribute, Specification, Compatibility, Terms, Privacy). */
export const PROSE_LOCALES: readonly Locale[] = ["en", "pt", "zh", "hi", "es", "fr", "bn", "ru", "de", "tr", "th", "hu", "id", "nl", "it", "pl", "sv", "ro", "ja", "vi", "af", "ar", "fa", "ur", "km"];

export function isLocale(v: unknown): v is Locale {
  return LOCALES.includes(v as Locale);
}
