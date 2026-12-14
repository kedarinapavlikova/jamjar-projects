-- Link-preview image for each jar (PNG rendered in the maker's browser). Nullable, so safe for live traffic.
ALTER TABLE jars ADD COLUMN og_png BYTEA;
