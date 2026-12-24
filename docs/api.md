# MBMap API

A small HTTP API to use the library from another app: search the maps, download
one, and have the download counted under your app's name. No key and no sign-up.

> **Not live yet.** The `/v1` endpoints are not deployed, so they answer `404` for now.

Base URL: `https://mbmap-downloads.afonsosriv.workers.dev`

## Search

```
GET /v1/maps?q=sdm630&vendor=eastron&limit=50&offset=0
```

All parameters are optional. `q` looks in the vendor, the model and the list of
models; `vendor` is the folder name; `limit` is 1 to 200 (default 50).

```json
{
  "total": 1,
  "limit": 50,
  "offset": 0,
  "maps": [
    {"id": "eastron/sdm630", "vendor": "Eastron", "model": "SDM630", "models": ["SDM630"],
     "description": "…", "status": "official", "revision": 1, "registers": 80, "sha256": "…", "size": 12345}
  ]
}
```

## Download a map

```
GET /v1/maps/{id}?app=YourApp
```

Returns the `.mbmap.json` file ([format](../SPEC.md)) and counts one download for
`YourApp`. `app` is required: 1 to 40 letters, digits, spaces, dots, `_` or `-`,
case ignored. Keep the same name in every version of your app.

```sh
curl "https://mbmap-downloads.afonsosriv.workers.dev/v1/maps/owen/trm251?app=YourApp"
```

## Count a download you made elsewhere

For an app that keeps its own copy of the maps, or gets them from GitHub:

```sh
curl -X POST https://mbmap-downloads.afonsosriv.workers.dev/v1/hits \
  -H "Content-Type: application/json" \
  -d '{"map": "owen/trm251", "app": "YourApp"}'
```

Answers `204`. Send it when a user takes a map, not each time the app reads it,
and do not send it for a map you already counted by downloading it above.

## Errors and limits

Errors are JSON, `{"error": "…"}`: `400` bad request, `404` no such map, `429`
too many counted downloads, `503` try again later. One address has at most 30
downloads counted a minute; past that, maps are still served but not counted.
The service runs on a free plan with a daily limit, so cache what you download
and use `sha256` and `revision` to tell when a map changed.

## What is stored

A number per map, format and app name. Nothing about your users: no cookie, no
identifier and no IP address. Because there is no key, the counts are a guide
and not proof: anyone can send any name.

The maps are [CC0](../LICENSE).
