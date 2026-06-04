import { hasDb, hasTikTokKeys } from "@/lib/env";
import { getStoredAuth, type TtsAuthRow } from "./auth";

export type ConnectionState = "not_configured" | "configured_unauthorized" | "connected";

export interface TikTokStatus {
  state: ConnectionState;
  shopName: string | null;
  lastSyncAt: string | null;
}

/** Drives every dormant-state UI for the Phase-2 API path. Never throws. */
export async function tikTokStatus(): Promise<TikTokStatus> {
  if (!hasTikTokKeys()) {
    return { state: "not_configured", shopName: null, lastSyncAt: null };
  }
  if (!hasDb()) {
    return { state: "configured_unauthorized", shopName: null, lastSyncAt: null };
  }
  let row: TtsAuthRow | null = null;
  try {
    row = await getStoredAuth();
  } catch {
    // table may not exist yet
  }
  if (row?.access_token && row.refresh_token) {
    return { state: "connected", shopName: row.shop_name, lastSyncAt: row.last_sync_at };
  }
  return { state: "configured_unauthorized", shopName: null, lastSyncAt: null };
}
