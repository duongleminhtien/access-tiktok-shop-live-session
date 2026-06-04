import { TTS } from "./config";
import { ttsFetch } from "./client";

interface ShopsData {
  shops?: Array<{
    id?: string;
    name?: string;
    cipher?: string;
    code?: string;
    region?: string;
  }>;
}

/** Fetch the authorized shop list and return the first (single-shop assumption). */
export async function fetchFirstShop(accessToken: string): Promise<{ id: string; cipher: string; name: string | null }> {
  const data = await ttsFetch<ShopsData>({
    path: TTS.PATHS.authorizedShops,
    accessToken,
  });
  const shop = data.shops?.[0];
  if (!shop?.cipher || !shop?.id) {
    throw new Error("No authorized shop returned by TikTok. Did the seller complete authorization?");
  }
  return { id: String(shop.id), cipher: shop.cipher, name: shop.name ?? null };
}
