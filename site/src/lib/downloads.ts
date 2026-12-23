// The download counter (workers/downloads). Empty, the default, switches it off:
// nothing is shown and nothing is sent.
export const DOWNLOADS_URL: string = (import.meta.env.PUBLIC_DOWNLOADS_URL ?? "").trim().replace(/\/+$/, "");
