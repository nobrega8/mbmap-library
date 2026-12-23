# Download counter

Counts the downloads of each map from the website, per format. It stores no
data about visitors. The site shows the count and sends a hit only when it is
built with `PUBLIC_DOWNLOADS_URL`; without it nothing changes.

It counts from the day it is switched on. Downloads taken straight from GitHub
are not seen, and a script that forges the `Origin` header can inflate a
number (30 a minute per address at most).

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
