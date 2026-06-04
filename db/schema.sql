-- TikTok LIVE Analytics Dashboard — schema
-- Run once against your Neon database: npm run db:push

DO $$ BEGIN
  CREATE TYPE live_source AS ENUM ('upload', 'api');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS live_sessions (
  id               BIGSERIAL PRIMARY KEY,
  source           live_source NOT NULL,

  -- identity / dedupe
  tts_live_id      TEXT,
  dedupe_key       TEXT NOT NULL,
  title            TEXT,

  -- timing (UTC; converted to Asia/Ho_Chi_Minh in the UI only)
  started_at       TIMESTAMPTZ,
  ended_at         TIMESTAMPTZ,
  duration_seconds INTEGER,

  -- base metrics (everything else derived in the view below)
  views            BIGINT NOT NULL DEFAULT 0,
  viewers          BIGINT NOT NULL DEFAULT 0,
  orders           BIGINT NOT NULL DEFAULT 0,
  gmv_vnd          BIGINT NOT NULL DEFAULT 0,

  -- provenance / debugging
  raw_data         JSONB,
  source_file      TEXT,
  ingested_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT uq_live_dedupe UNIQUE (dedupe_key)
);

CREATE INDEX IF NOT EXISTS idx_live_started_at ON live_sessions (started_at);
CREATE INDEX IF NOT EXISTS idx_live_source     ON live_sessions (source);

-- Derived metrics live in ONE place. Formula fix = replace view, no backfill.
CREATE OR REPLACE VIEW live_sessions_metrics AS
SELECT
  *,
  CASE WHEN views > 0  THEN ROUND(gmv_vnd::numeric * 1000 / views, 0)               END AS gpm_vnd,
  CASE WHEN views > 0  THEN ROUND(orders::numeric / views, 6)                        END AS conversion_rate,
  CASE WHEN orders > 0 THEN ROUND(gmv_vnd::numeric / orders, 0)                      END AS aov_vnd,
  CASE WHEN duration_seconds > 0
       THEN ROUND(gmv_vnd::numeric * 3600 / duration_seconds, 0)                     END AS gmv_per_hour_vnd
FROM live_sessions;

-- Phase-2 TikTok Shop API tokens (single shop -> single row)
CREATE TABLE IF NOT EXISTS tts_auth (
  id                 INT PRIMARY KEY DEFAULT 1,
  shop_cipher        TEXT,
  shop_id            TEXT,
  shop_name          TEXT,
  access_token       TEXT,
  refresh_token      TEXT,
  access_expires_at  TIMESTAMPTZ,
  refresh_expires_at TIMESTAMPTZ,
  last_sync_at       TIMESTAMPTZ,
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT tts_auth_singleton CHECK (id = 1)
);
