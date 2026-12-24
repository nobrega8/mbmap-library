// Download counter of the website. It stores a number per map and format and
// nothing about the visitor: no cookie, no identifier, no address. The address
// is only the key of the rate limit and is not written anywhere.
//
//   POST /hit    body {"map": "maps/vendor/model.mbmap.json", "format": "csv"}
//   GET  /count?map=maps/vendor/model.mbmap.json   ->  {"count": 12}
//   GET  /counts   ->  {"total": 40, "maps": {"maps/vendor/model.mbmap.json": 12}}
//
// The API for other apps, open to every origin (docs/api.md):
//
//   GET  /v1/maps?q=&vendor=&limit=&offset=
//   GET  /v1/maps/{vendor}/{model}?app=Name   the map, counted as a download by "Name"
//   POST /v1/hits  body {"map": ..., "app": "Name", "format": "mbmap.json"}

const MAP = /^maps\/[a-z0-9-]+\/[a-z0-9._+-]+\.mbmap\.json$/;
const FORMATS = new Set(["mbmap.json", "json", "csv", "yaml", "yml", "file", "copy", "github", "ha.yaml", "pdf"]);

// /counts reads every row, and D1's free plan limits the rows read a day by the
// whole account: an instance of the Worker asks once in five minutes
const COUNTS_TTL = 5 * 60 * 1000;
let cached = null;

// The name an app gives itself. It is stored as written, in lower case.
const APP = /^[a-z0-9][a-z0-9 ._-]{0,39}$/;
const appName = (v) => {
  const name = typeof v === "string" ? v.trim().toLowerCase() : "";
  return APP.test(name) ? name : null;
};

const INDEX_TTL = 5 * 60 * 1000;
let library = null;

/** The maps of the repository's index.json, by path. */
async function loadIndex(env) {
  if (!library || Date.now() - library.at > INDEX_TTL) {
    const r = await fetch(`${env.RAW_BASE}/index.json`, { cf: { cacheTtl: 300 } });
    if (!r.ok) throw new Error(`index.json: HTTP ${r.status}`);
    const { maps } = await r.json();
    library = { at: Date.now(), maps: new Map(maps.map((m) => [m.path, m])) };
  }
  return library.maps;
}

const UPSERT = "INSERT INTO downloads (map, format, count) VALUES (?, ?, 1) ON CONFLICT (map, format) DO UPDATE SET count = count + 1";
const UPSERT_APP =
  "INSERT INTO app_downloads (app, map, format, count) VALUES (?, ?, ?, 1) ON CONFLICT (app, map, format) DO UPDATE SET count = count + 1";

/** Counts one download, unless the address is past its limit. */
async function count(request, env, map, format, app) {
  const { success } = await env.HITS.limit({ key: request.headers.get("CF-Connecting-IP") ?? "none" });
  if (!success) return false;
  const statements = [env.DB.prepare(UPSERT).bind(map, format)];
  if (app) statements.push(env.DB.prepare(UPSERT_APP).bind(app, map, format));
  await env.DB.batch(statements);
  return true;
}

const API_CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

const fail = (status, error) => Response.json({ error }, { status, headers: API_CORS });

async function api(request, env, ctx, url) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: API_CORS });

  if (request.method === "GET" && url.pathname === "/v1/maps") {
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const vendor = (url.searchParams.get("vendor") ?? "").trim().toLowerCase();
    const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit") ?? "50", 10) || 50, 1), 200);
    const offset = Math.max(parseInt(url.searchParams.get("offset") ?? "0", 10) || 0, 0);
    const found = [...(await loadIndex(env)).values()].filter((m) => {
      if (vendor && m.path.split("/")[1] !== vendor) return false;
      return !q || [m.vendor, m.model, ...(m.models ?? [])].join(" ").toLowerCase().includes(q);
    });
    const maps = found.slice(offset, offset + limit).map((m) => ({
      id: m.path.replace(/^maps\/|\.mbmap\.json$/g, ""),
      vendor: m.vendor,
      model: m.model,
      models: m.models,
      description: m.description,
      status: m.status,
      revision: m.revision,
      registers: m.registers,
      sha256: m.sha256,
      size: m.size,
    }));
    return Response.json({ total: found.length, limit, offset, maps }, { headers: { ...API_CORS, "Cache-Control": "public, max-age=300" } });
  }

  const one = url.pathname.match(/^\/v1\/maps\/([a-z0-9-]+\/[a-z0-9._+-]+)$/);
  if (request.method === "GET" && one) {
    const app = appName(url.searchParams.get("app"));
    if (!app) return fail(400, "Give your app's name in ?app= (1 to 40 letters, digits, spaces, dots, _ or -)");
    const path = `maps/${one[1]}.mbmap.json`;
    if (!(await loadIndex(env)).has(path)) return fail(404, "No such map");
    const r = await fetch(`${env.RAW_BASE}/${path}`, { cf: { cacheTtl: 300 } });
    if (!r.ok) return fail(502, "Could not read the map");
    // The map is served even when the count fails or is over the limit
    ctx.waitUntil(count(request, env, path, "mbmap.json", app).catch((e) => console.error(e)));
    return new Response(r.body, {
      headers: { ...API_CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  if (request.method === "POST" && url.pathname === "/v1/hits") {
    if (Number(request.headers.get("Content-Length") ?? 0) > 512) return fail(413, "Too large");
    let body;
    try {
      body = JSON.parse((await request.text()).slice(0, 512));
    } catch {
      return fail(400, "The body is not JSON");
    }
    const { map, format = "mbmap.json" } = body ?? {};
    const app = appName(body?.app);
    if (!app) return fail(400, "Give your app's name in \"app\"");
    if (typeof map !== "string" || !FORMATS.has(format)) return fail(400, "Bad map or format");
    const path = map.startsWith("maps/") ? map : `maps/${map}.mbmap.json`;
    if (!(await loadIndex(env)).has(path)) return fail(404, "No such map");
    if (!(await count(request, env, path, format, app))) return fail(429, "Too many downloads from this address");
    return new Response(null, { status: 204, headers: API_CORS });
  }

  return fail(404, "Not found");
}

async function handle(request, env, cors, ctx) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/v1/")) return api(request, env, ctx, url);

  if (request.method === "GET" && url.pathname === "/count") {
    const map = url.searchParams.get("map") ?? "";
    if (!MAP.test(map) || map.length > 200) return new Response("Bad request", { status: 400, headers: cors });
    const row = await env.DB.prepare("SELECT SUM(count) AS count FROM downloads WHERE map = ?").bind(map).first();
    return Response.json({ count: row?.count ?? 0 }, { headers: { ...cors, "Cache-Control": "public, max-age=60" } });
  }

  if (request.method === "GET" && url.pathname === "/counts") {
    if (!cached || Date.now() - cached.at > COUNTS_TTL) {
      const { results } = await env.DB.prepare("SELECT map, SUM(count) AS count FROM downloads GROUP BY map").all();
      const maps = Object.fromEntries(results.map((r) => [r.map, r.count]));
      cached = { at: Date.now(), body: { total: results.reduce((sum, r) => sum + r.count, 0), maps } };
    }
    return Response.json(cached.body, { headers: { ...cors, "Cache-Control": "public, max-age=300" } });
  }

  if (request.method === "POST" && url.pathname === "/hit") {
    // Keeps other websites out; a script can still send this header
    if (request.headers.get("Origin") !== env.SITE_ORIGIN) return new Response("Forbidden", { status: 403 });
    if (Number(request.headers.get("Content-Length") ?? 0) > 512) return new Response("Too large", { status: 413 });
    const { success } = await env.HITS.limit({ key: request.headers.get("CF-Connecting-IP") ?? "none" });
    if (!success) return new Response(null, { status: 429, headers: cors });
    let body;
    try {
      body = JSON.parse((await request.text()).slice(0, 512));
    } catch {
      return new Response("Bad request", { status: 400, headers: cors });
    }
    const { map, format } = body ?? {};
    if (typeof map !== "string" || !MAP.test(map) || map.length > 200 || !FORMATS.has(format)) {
      return new Response("Bad request", { status: 400, headers: cors });
    }
    await env.DB.prepare(
      "INSERT INTO downloads (map, format, count) VALUES (?, ?, 1) ON CONFLICT (map, format) DO UPDATE SET count = count + 1",
    ).bind(map, format).run();
    return new Response(null, { status: 204, headers: cors });
  }

  return new Response("Not found", { status: 404 });
}

export default {
  async fetch(request, env, ctx) {
    const cors = { "Access-Control-Allow-Origin": env.SITE_ORIGIN, Vary: "Origin" };
    try {
      return await handle(request, env, cors, ctx);
    } catch (e) {
      // D1 refuses, for one, once the account passes its daily limit
      console.error(e);
      const headers = new URL(request.url).pathname.startsWith("/v1/") ? API_CORS : cors;
      return new Response("Unavailable", { status: 503, headers });
    }
  },
};
