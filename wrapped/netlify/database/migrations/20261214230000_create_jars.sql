-- Jars made with the jar maker. Stores only the AI-written story, never the visitor's typed moments.
CREATE TABLE jars (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT 'friend',
  jar_name TEXT,
  headline TEXT,
  aura TEXT,
  data JSONB NOT NULL,
  on_shelf BOOLEAN NOT NULL DEFAULT FALSE,
  hidden BOOLEAN NOT NULL DEFAULT FALSE,
  hearts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX jars_shelf_idx ON jars (on_shelf, hidden, created_at DESC);
