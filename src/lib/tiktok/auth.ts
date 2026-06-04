import { TTS } from "./config";
import { ttsAuthFetch } from "./client";
import { ttsAppKey, ttsAppSecret } from "@/lib/env";
import { sql } from "@/lib/db";

export interface TokenData {
  access_token: string;
  access_token_expire_in: number; // epoch seconds
  refresh_token: string;
  refresh_token_expire_in: number; // epoch seconds
  seller_name?: string;
}

/**
 * Seller authorization page URL.
 * Partner Center usually shows an exact "authorization link" for your app — if you have
 * one, set it as TTS_AUTH_URL in env and it is used as-is. Otherwise we build the
 * standard app_key link.
 */
export function buildAuthUrl(state: string): string {
  const exact = process.env.TTS_AUTH_URL;
  if (exact) {
    const sep = exact.includes("?") ? "&" : "?";
    return `${exact}${sep}state=${encodeURIComponent(state)}`;
  }
  return `${TTS.SERVICE_BASE}/open/authorize?app_key=${encodeURIComponent(ttsAppKey())}&state=${encodeURIComponent(state)}`;
}

export async function exchangeAuthCode(authCode: string): Promise<TokenData> {
  return ttsAuthFetch<TokenData>(TTS.PATHS.tokenGet, {
    app_key: ttsAppKey(),
    app_secret: ttsAppSecret(),
    auth_code: authCode,
    grant_type: "authorized_code",
  });
}

export async function refreshAccessToken(refreshToken: string): Promise<TokenData> {
  return ttsAuthFetch<TokenData>(TTS.PATHS.tokenRefresh, {
    app_key: ttsAppKey(),
    app_secret: ttsAppSecret(),
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
}

export interface TtsAuthRow {
  shop_cipher: string | null;
  shop_id: string | null;
  shop_name: string | null;
  access_token: string | null;
  refresh_token: string | null;
  access_expires_at: string | null;
  refresh_expires_at: string | null;
  last_sync_at: string | null;
}

export async function getStoredAuth(): Promise<TtsAuthRow | null> {
  const rows = (await sql()`SELECT * FROM tts_auth WHERE id = 1`) as TtsAuthRow[];
  return rows[0] ?? null;
}

export async function storeTokens(t: TokenData): Promise<void> {
  await sql()`
    INSERT INTO tts_auth (id, access_token, refresh_token, access_expires_at, refresh_expires_at, shop_name, updated_at)
    VALUES (1, ${t.access_token}, ${t.refresh_token},
            to_timestamp(${t.access_token_expire_in}), to_timestamp(${t.refresh_token_expire_in}),
            ${t.seller_name ?? null}, now())
    ON CONFLICT (id) DO UPDATE SET
      access_token = EXCLUDED.access_token,
      refresh_token = EXCLUDED.refresh_token,
      access_expires_at = EXCLUDED.access_expires_at,
      refresh_expires_at = EXCLUDED.refresh_expires_at,
      shop_name = COALESCE(EXCLUDED.shop_name, tts_auth.shop_name),
      updated_at = now()
  `;
}

export async function storeShop(shopId: string, cipher: string, name: string | null): Promise<void> {
  await sql()`
    UPDATE tts_auth SET shop_id = ${shopId}, shop_cipher = ${cipher},
           shop_name = COALESCE(${name}, shop_name), updated_at = now()
    WHERE id = 1
  `;
}

export async function markSynced(): Promise<void> {
  await sql()`UPDATE tts_auth SET last_sync_at = now(), updated_at = now() WHERE id = 1`;
}

/** Returns a valid access token, refreshing it first when it expires within 1 hour. */
export async function ensureFreshToken(): Promise<{ accessToken: string; row: TtsAuthRow }> {
  const row = await getStoredAuth();
  if (!row?.access_token || !row.refresh_token) {
    throw new Error("TikTok Shop is not connected yet. Open Settings and click Connect.");
  }
  const expiresAt = row.access_expires_at ? new Date(row.access_expires_at).getTime() : 0;
  if (expiresAt - Date.now() > 3600 * 1000) {
    return { accessToken: row.access_token, row };
  }
  const fresh = await refreshAccessToken(row.refresh_token);
  await storeTokens(fresh);
  return { accessToken: fresh.access_token, row: { ...row, access_token: fresh.access_token } };
}
