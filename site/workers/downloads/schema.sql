CREATE TABLE IF NOT EXISTS downloads (
  map    TEXT NOT NULL,
  format TEXT NOT NULL,
  count  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (map, format)
);
