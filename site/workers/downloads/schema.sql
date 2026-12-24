CREATE TABLE IF NOT EXISTS downloads (
  map    TEXT NOT NULL,
  format TEXT NOT NULL,
  count  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (map, format)
);

-- Downloads made by other apps through the API (/v1), by the name each app gives.
-- They are counted in `downloads` too: this table only says where they came from.
CREATE TABLE IF NOT EXISTS app_downloads (
  app    TEXT NOT NULL,
  map    TEXT NOT NULL,
  format TEXT NOT NULL,
  count  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (app, map, format)
);
