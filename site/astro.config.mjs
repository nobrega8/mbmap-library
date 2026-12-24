// @ts-check
import { defineConfig } from "astro/config";

// Where the site is published. The GitHub Pages workflow passes both from
// actions/configure-pages, so a custom domain needs no change here:
//   SITE_ORIGIN  https://nobrega8.github.io (or the custom domain)
//   BASE_PATH    /mbmap-library (or "" at the root of a domain)
// Always https: GitHub Pages reports http until HTTPS is enforced, and
// canonical URLs, Open Graph and the sitemap must not point at http.
const site = (process.env.SITE_ORIGIN || "https://nobrega8.github.io").replace(/^http:\/\/(?!localhost)/, "https://");
const base = process.env.BASE_PATH ?? "/mbmap-library";

export default defineConfig({
  site,
  base: base || "/",
  // Pages are folders (/devices/abb/acs580/index.html) so GitHub Pages
  // serves every URL without a redirect.
  trailingSlash: "always",
  build: { format: "directory" },
  compressHTML: true,
  i18n: {
    defaultLocale: "en",
    locales: ["en", "pt", "zh", "hi", "es", "fr", "bn", "ru", "de", "tr", "th", "hu", "id", "nl", "it", "pl", "sv", "ro", "ja", "vi", "af", "ar", "fa", "ur", "km"],
    // English at the root, other languages under /pt/, /zh/, /hi/, /es/, /fr/, /bn/, /ru/, /de/, /tr/, /th/, /hu/, /id/, /nl/, /it/, /pl/, /sv/, /ro/, /ja/, /vi/, /af/, /ar/, /fa/, /ur/, /km/
    routing: { prefixDefaultLocale: false },
  },
});
