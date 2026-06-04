import { NextRequest, NextResponse } from "next/server";
import { exchangeAuthCode, storeTokens, storeShop } from "@/lib/tiktok/auth";
import { fetchFirstShop } from "@/lib/tiktok/shops";

export const runtime = "nodejs";

/** TikTok redirects the seller here after authorization: ?code=...&state=... */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const code = url.searchParams.get("code");

  const settings = url.clone();
  settings.pathname = "/settings";
  settings.search = "";

  if (!code) {
    settings.searchParams.set("error", "TikTok did not return an auth code.");
    return NextResponse.redirect(settings);
  }

  try {
    const tokens = await exchangeAuthCode(code);
    await storeTokens(tokens);

    // fetch + store shop cipher right away
    const shop = await fetchFirstShop(tokens.access_token);
    await storeShop(shop.id, shop.cipher, shop.name);

    settings.searchParams.set("connected", "1");
    return NextResponse.redirect(settings);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    settings.searchParams.set("error", message.slice(0, 300));
    return NextResponse.redirect(settings);
  }
}
