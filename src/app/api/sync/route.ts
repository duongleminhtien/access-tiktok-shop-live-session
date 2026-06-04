import { NextResponse } from "next/server";
import { tikTokStatus } from "@/lib/tiktok/status";
import { ensureFreshToken, getStoredAuth, markSynced, storeShop } from "@/lib/tiktok/auth";
import { fetchFirstShop } from "@/lib/tiktok/shops";
import { fetchAllLives } from "@/lib/tiktok/lives";
import { upsertSessions } from "@/lib/store";
import { TtsApiError } from "@/lib/tiktok/client";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST() {
  const status = await tikTokStatus();

  if (status.state === "not_configured") {
    return NextResponse.json(
      { error: "TikTok API keys are not configured. Set TTS_APP_KEY and TTS_APP_SECRET — see SETUP.md (Phase 2)." },
      { status: 409 }
    );
  }
  if (status.state === "configured_unauthorized") {
    return NextResponse.json(
      { error: "TikTok Shop not connected yet. Open Settings → Connect TikTok Shop." },
      { status: 409 }
    );
  }

  try {
    const { accessToken } = await ensureFreshToken();

    // make sure we have the shop cipher
    let row = await getStoredAuth();
    if (!row?.shop_cipher) {
      const shop = await fetchFirstShop(accessToken);
      await storeShop(shop.id, shop.cipher, shop.name);
      row = await getStoredAuth();
    }

    const sessions = await fetchAllLives(accessToken, row!.shop_cipher!);
    const { inserted, updated } = await upsertSessions(sessions);
    await markSynced();

    return NextResponse.json({ ok: true, fetched: sessions.length, inserted, updated });
  } catch (e) {
    if (e instanceof TtsApiError) {
      return NextResponse.json(
        {
          error: e.message,
          ttsCode: e.ttsCode,
          requestId: e.requestId,
          hint:
            e.httpStatus === 404 || e.ttsCode === 404
              ? "Endpoint not found — the analytics API version in src/lib/tiktok/config.ts likely needs updating (check Partner Center docs)."
              : undefined,
        },
        { status: 502 }
      );
    }
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
