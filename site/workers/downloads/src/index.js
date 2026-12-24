// Download counter of the website. It stores a number per map and format and
// nothing about the visitor: no cookie, no identifier, no address. The address
// is only the key of the rate limit and is not written anywhere.
//
//   POST /hit    body {"map": "maps/vendor/model.mbmap.json", "format": "csv"}
//   GET  /count?map=maps/vendor/model.mbmap.json   ->  {"count": 12}
//   GET  /counts   ->  {"total": 40, "maps": {"maps/vendor/model.mbmap.json": 12}}

const MAP = /^maps\/[a-z0-9-]+\/[a-z0-9._+-]+\.mbmap\.json$/;
const FORMATS = new Set(["mbmap.json", "json", "csv", "yaml", "yml", "file", "copy", "github", "ha.yaml", "pdf"]);

// /counts reads every row, and D1's free plan limits the rows read a day by the
// whole account: an instance of the Worker asks once in five minutes
const COUNTS_TTL = 5 * 60 * 1000;
let cached = null;

async function handle(request, env, cors) {
  const url = new URL(request.url);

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
  async fetch(request, env) {
    const cors = { "Access-Control-Allow-Origin": env.SITE_ORIGIN, Vary: "Origin" };
    try {
      return await handle(request, env, cors);
    } catch (e) {
      // D1 refuses, for one, once the account passes its daily limit
      console.error(e);
      return new Response("Unavailable", { status: 503, headers: cors });
    }
  },
};
