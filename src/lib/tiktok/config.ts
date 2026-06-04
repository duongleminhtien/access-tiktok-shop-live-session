/**
 * ★ ALL TikTok Shop Open Platform endpoints + API versions live HERE. ★
 *
 * The analytics version below is UNCONFIRMED (Partner Center docs are login-gated).
 * After registering your partner app, verify the "Data & Insights" LIVE performance
 * endpoints in the docs and correct ONLY this file if needed.
 */

export const TTS = {
  /** Token endpoints (NOT signed) */
  AUTH_BASE: "https://auth.tiktok-shops.com",
  /** Seller authorization page (legacy app_key flow; Partner Center may give you an exact link instead) */
  SERVICE_BASE: "https://services.tiktokshop.com",
  /** Signed API calls (SEA / global shops, incl. Vietnam) */
  API_BASE: "https://open-api.tiktokglobalshop.com",

  PATHS: {
    tokenGet: "/api/v2/token/get",
    tokenRefresh: "/api/v2/token/refresh",
    authorizedShops: "/authorization/202309/shops",

    // ⚠ VERIFY version after app approval (could be 202405 / 202409 / 202501)
    liveList: "/analytics/202405/shop_lives/performance",
    liveDetail: (liveId: string) => `/analytics/202405/shop_lives/${liveId}/performance`,
  },
} as const;

/** How many pages of live history to pull per "Sync now" click. */
export const SYNC_MAX_PAGES = 10;
export const SYNC_PAGE_SIZE = 50;
