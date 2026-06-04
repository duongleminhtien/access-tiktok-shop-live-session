import { TTS, SYNC_MAX_PAGES, SYNC_PAGE_SIZE } from "./config";
import { ttsFetch } from "./client";
import { computeDedupeKey } from "@/lib/parser/dedupe";
import { NormalizedSession } from "@/lib/parser/types";
import { parseVnd } from "@/lib/money";

/**
 * ⚠ Field names below are defensive guesses pending Partner Center doc verification
 * (the response schema is behind the partner login). Every field is read through
 * several fallback keys, and the raw object is stored in raw_data for inspection.
 */
type RawLive = Record<string, unknown>;

interface LiveListData {
  lives?: RawLive[];
  live_list?: RawLive[];
  live_performances?: RawLive[];
  items?: RawLive[];
  next_page_token?: string;
  page_token?: string;
}

function pick(obj: RawLive, keys: string[]): unknown {
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k];
  }
  return null;
}

function toEpochDate(v: unknown): Date | null {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return null;
  // epoch seconds vs milliseconds
  return new Date(n > 1e12 ? n : n * 1000);
}

function toInt(v: unknown): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === "object") {
    // amount objects like { amount: "1234.56", currency: "VND" }
    const amount = (v as Record<string, unknown>).amount;
    return Math.max(0, Math.round(Number(amount ?? 0) || 0));
  }
  const n = parseVnd(String(v));
  return Math.max(0, n ?? 0);
}

export function mapApiLive(raw: RawLive): NormalizedSession | null {
  const liveId = pick(raw, ["live_id", "id", "room_id", "live_room_id"]);
  const startedAt = toEpochDate(pick(raw, ["start_time", "live_start_time", "started_at", "create_time"]));
  const endedAt = toEpochDate(pick(raw, ["end_time", "live_end_time", "ended_at"]));

  const idStr = liveId === null ? null : String(liveId);
  const dedupeKey = computeDedupeKey(idStr, startedAt);
  if (!dedupeKey) return null;

  let duration: number | null = null;
  const rawDuration = pick(raw, ["duration", "duration_seconds", "live_duration"]);
  if (rawDuration !== null && Number.isFinite(Number(rawDuration))) duration = Math.round(Number(rawDuration));
  else if (startedAt && endedAt) duration = Math.max(0, Math.round((endedAt.getTime() - startedAt.getTime()) / 1000)) || null;

  return NormalizedSession.parse({
    source: "api" as const,
    tts_live_id: idStr,
    dedupe_key: dedupeKey,
    title: (pick(raw, ["title", "live_title", "name"]) as string | null) ?? null,
    started_at: startedAt,
    ended_at: endedAt,
    duration_seconds: duration,
    views: toInt(pick(raw, ["views", "live_views", "total_views", "view_count"])),
    viewers: toInt(pick(raw, ["viewers", "unique_viewers", "total_viewers", "viewer_count"])),
    orders: toInt(pick(raw, ["sku_orders", "orders", "paid_orders", "order_count", "unit_sold"])),
    gmv_vnd: toInt(pick(raw, ["gmv", "total_gmv", "live_gmv", "gross_revenue", "revenue"])),
    raw_data: raw,
    source_file: null,
  });
}

/** Pull live performance pages until exhausted (bounded by SYNC_MAX_PAGES). */
export async function fetchAllLives(accessToken: string, shopCipher: string): Promise<NormalizedSession[]> {
  const sessions: NormalizedSession[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < SYNC_MAX_PAGES; page++) {
    const data = await ttsFetch<LiveListData>({
      path: TTS.PATHS.liveList,
      accessToken,
      shopCipher,
      query: {
        page_size: SYNC_PAGE_SIZE,
        ...(pageToken ? { page_token: pageToken } : {}),
      },
    });

    const list = data.lives ?? data.live_list ?? data.live_performances ?? data.items ?? [];
    for (const raw of list) {
      const mapped = mapApiLive(raw);
      if (mapped) sessions.push(mapped);
    }

    pageToken = data.next_page_token || data.page_token || undefined;
    if (!pageToken || list.length === 0) break;
  }

  return sessions;
}
