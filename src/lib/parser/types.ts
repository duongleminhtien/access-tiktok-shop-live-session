import { z } from "zod";

/** A live session normalized from ANY source (upload file or TikTok API). */
export const NormalizedSession = z.object({
  source: z.enum(["upload", "api"]),
  tts_live_id: z.string().nullable(),
  dedupe_key: z.string().min(1),
  title: z.string().nullable(),
  started_at: z.date().nullable(),
  ended_at: z.date().nullable(),
  duration_seconds: z.number().int().nullable(),
  views: z.number().int().nonnegative(),
  viewers: z.number().int().nonnegative(),
  orders: z.number().int().nonnegative(),
  gmv_vnd: z.number().int().nonnegative(),
  raw_data: z.record(z.string(), z.unknown()),
  source_file: z.string().nullable(),
});

export type NormalizedSession = z.infer<typeof NormalizedSession>;

export interface ParseResult {
  sessions: NormalizedSession[];
  /** Raw headers we could not map — shown to the user so they can tell us */
  unmatchedColumns: string[];
  /** Rows skipped because they had no usable identity (no live id AND no start time) */
  skippedRows: number;
  /** Total data rows seen */
  totalRows: number;
}
