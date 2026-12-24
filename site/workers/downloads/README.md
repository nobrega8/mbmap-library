# Download counter

Counts the downloads of each map from the website, per format. Copying the raw
JSON (`copy`) and opening the file on GitHub from a device page (`github`) count
too.

Every way of taking a map adds to the same total, but the table keeps one number
per map and type: `mbmap.json`, `csv`, `pdf`, `ha.yaml` (Home Assistant), `copy` and
`github`. It stores no
data about visitors. The site shows the count and sends a hit only when it is
built with `PUBLIC_DOWNLOADS_URL`; without it nothing changes.

It counts from the day it is switched on. Downloads taken straight from GitHub
are not seen, and a script that forges the `Origin` header can inflate a
number (30 a minute per address at most).

D1's free plan limits the rows read and written a day for the whole account,
other databases included. Past it the Worker answers 503 until midnight UTC:
the site shows no counts and the hits of that time are lost.

## API for other apps

`/v1` lets other apps search the library, download maps and have those downloads
counted under their name: see [docs/api.md](../../../docs/api.md). Each of them
is in the totals above and also in `app_downloads`:

```sh
npx wrangler d1 execute mbmap-downloads --remote \
  --command "SELECT app, SUM(count) AS total FROM app_downloads GROUP BY app ORDER BY total DESC"
```

A database made before the API needs the new table: run `schema.sql` again
before deploying (it only creates what is missing).

## Switch it on

In this folder:

```sh
npx wrangler login
npx wrangler d1 create mbmap-downloads      # put the database_id in wrangler.jsonc
npx wrangler d1 execute mbmap-downloads --remote --file schema.sql
npx wrangler deploy                         # prints the Worker's URL
```

Then give the URL to the website build and rebuild it:

```sh
gh variable set DOWNLOADS_URL --body https://mbmap-downloads.<your-subdomain>.workers.dev
gh workflow run site.yml
```

## Read the numbers

```sh
npx wrangler d1 execute mbmap-downloads --remote \
  --command "SELECT map, SUM(count) AS total FROM downloads GROUP BY map ORDER BY total DESC LIMIT 20"
```

By type:

```sh
npx wrangler d1 execute mbmap-downloads --remote \
  --command "SELECT format, SUM(count) AS total FROM downloads GROUP BY format ORDER BY total DESC"
```
