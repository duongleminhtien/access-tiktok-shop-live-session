import { NextResponse } from "next/server";
import { buildAuthUrl } from "@/lib/tiktok/auth";
import { hasTikTokKeys } from "@/lib/env";

export async function GET() {
  if (!hasTikTokKeys()) {
    return NextResponse.json(
      { error: "TTS_APP_KEY / TTS_APP_SECRET not set. See SETUP.md (Phase 2)." },
      { status: 409 }
    );
  }
  // state ties the callback to this deployment; TikTok echoes it back
  const state = `tld-${Date.now()}`;
  return NextResponse.redirect(buildAuthUrl(state));
}
