import { sql } from "@/lib/db";
import type { NormalizedSession } from "@/lib/parser/types";

export interface UpsertSummary {
  inserted: number;
  updated: number;
}

/**
 * Single upsert path for BOTH ingestion sources (upload + API).
 * `xmax = 0` is the standard Postgres trick to detect insert-vs-update in an upsert.
 */
export async function upsertSessions(sessions: NormalizedSession[]): Promise<UpsertSummary> {
  const db = sql();
  let inserted = 0;
  let updated = 0;

  for (const s of sessions) {
    const rows = (await db`
      INSERT INTO live_sessions
        (source, tts_live_id, dedupe_key, title, started_at, ended_at, duration_seconds,
         views, viewers, orders, gmv_vnd, raw_data, source_file, updated_at)
      VALUES
        (${s.source}, ${s.tts_live_id}, ${s.dedupe_key}, ${s.title},
         ${s.started_at}, ${s.ended_at}, ${s.duration_seconds},
         ${s.views}, ${s.viewers}, ${s.orders}, ${s.gmv_vnd},
         ${JSON.stringify(s.raw_data)}::jsonb, ${s.source_file}, now())
      ON CONFLICT (dedupe_key) DO UPDATE SET
        source = EXCLUDED.source,
        tts_live_id = COALESCE(EXCLUDED.tts_live_id, live_sessions.tts_live_id),
        title = COALESCE(EXCLUDED.title, live_sessions.title),
        started_at = COALESCE(EXCLUDED.started_at, live_sessions.started_at),
        ended_at = COALESCE(EXCLUDED.ended_at, live_sessions.ended_at),
        duration_seconds = COALESCE(EXCLUDED.duration_seconds, live_sessions.duration_seconds),
        views = EXCLUDED.views,
        viewers = EXCLUDED.viewers,
        orders = EXCLUDED.orders,
        gmv_vnd = EXCLUDED.gmv_vnd,
        raw_data = EXCLUDED.raw_data,
        source_file = COALESCE(EXCLUDED.source_file, live_sessions.source_file),
        updated_at = now()
      RETURNING (xmax = 0) AS is_insert
    `) as { is_insert: boolean }[];

    if (rows[0]?.is_insert) inserted++;
    else updated++;
  }

  return { inserted, updated };
}

/** Row shape returned by the live_sessions_metrics view. */
export interface SessionRow {
  id: string;
  source: "upload" | "api";
  tts_live_id: string | null;
  dedupe_key: string;
  title: string | null;
  started_at: string | null;
  ended_at: string | null;
  duration_seconds: number | null;
  views: string;
  viewers: string;
  orders: string;
  gmv_vnd: string;
  gpm_vnd: string | null;
  conversion_rate: string | null;
  aov_vnd: string | null;
  gmv_per_hour_vnd: string | null;
  source_file: string | null;
  ingested_at: string;
}

/** Convert Neon's stringy bigints/numerics into plain numbers for the UI. */
export function toSession(r: SessionRow) {
  return {
    id: String(r.id),
    source: r.source,
    ttsLiveId: r.tts_live_id,
    title: r.title,
    startedAt: r.started_at ? new Date(r.started_at) : null,
    endedAt: r.ended_at ? new Date(r.ended_at) : null,
    durationSeconds: r.duration_seconds,
    views: Number(r.views),
    viewers: Number(r.viewers),
    orders: Number(r.orders),
    gmvVnd: Number(r.gmv_vnd),
    gpmVnd: r.gpm_vnd === null ? null : Number(r.gpm_vnd),
    conversionRate: r.conversion_rate === null ? null : Number(r.conversion_rate),
    aovVnd: r.aov_vnd === null ? null : Number(r.aov_vnd),
    gmvPerHourVnd: r.gmv_per_hour_vnd === null ? null : Number(r.gmv_per_hour_vnd),
    sourceFile: r.source_file,
  };
}

export type Session = ReturnType<typeof toSession>;
