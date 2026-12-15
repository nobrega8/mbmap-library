// The language a map is written in (CONTRIBUTING.md, "Maps in other
// languages"), as opposed to the language of the site around it. Imports
// nothing from node, so the build and the browser scripts share it.

/** Tag of a map's file name prefix: "es", "pt-br". Lowercase ISO 639-1, plus a region when it matters. */
export const LANG_PREFIX = /^([a-z]{2,3}(?:-[a-z]{2})?)-(.+)$/;

/** "pt-br" → "pt-BR", the form Intl expects. */
export const bcp47 = (tag: string) => tag.replace(/-([a-z]{2})$/, (_, r: string) => "-" + r.toUpperCase());

/** The language in its own name, capitalised: "Español", "Português (Brasil)". */
export function languageName(tag: string): string {
  try {
    const name = new Intl.DisplayNames([bcp47(tag)], { type: "language", languageDisplay: "dialect" }).of(bcp47(tag)) ?? tag;
    return name.charAt(0).toLocaleUpperCase(bcp47(tag)) + name.slice(1);
  } catch {
    return tag.toUpperCase();
  }
}

/** The language named in another one, for running text: "inglés" in Spanish, "English" in English. */
export function languageNameIn(tag: string, inTag: string): string {
  try {
    return new Intl.DisplayNames([inTag], { type: "language", languageDisplay: "dialect" }).of(bcp47(tag)) ?? tag;
  } catch {
    return tag.toUpperCase();
  }
}

/** Short label for a list: "ES", "PT-BR". */
export const languageCode = (tag: string) => tag.toUpperCase();
