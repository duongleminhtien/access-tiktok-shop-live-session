import { TTS } from "./config";
import { generateSign } from "./sign";
import { ttsAppKey, ttsAppSecret } from "@/lib/env";

export class TtsApiError extends Error {
  constructor(
    message: string,
    public readonly httpStatus: number,
    public readonly ttsCode: number | null,
    public readonly requestId: string | null
  ) {
    super(message);
    this.name = "TtsApiError";
  }
}

interface TtsEnvelope<T> {
  code: number;
  message: string;
  data: T;
  request_id?: string;
}

/**
 * Signed fetch against the TikTok Shop Open API.
 * Throws TtsApiError with TikTok's error code/message — surfaced as a banner in the UI,
 * so a wrong endpoint version shows up clearly instead of failing silently.
 */
export async function ttsFetch<T>(opts: {
  method?: "GET" | "POST";
  path: string;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  accessToken: string;
  shopCipher?: string;
}): Promise<T> {
  const { method = "GET", path, accessToken, shopCipher } = opts;

  const query: Record<string, string | number | undefined> = {
    ...opts.query,
    app_key: ttsAppKey(),
    timestamp: Math.floor(Date.now() / 1000),
  };
  if (shopCipher) query.shop_cipher = shopCipher;

  const bodyStr = opts.body !== undefined ? JSON.stringify(opts.body) : undefined;
  query.sign = generateSign({ appSecret: ttsAppSecret(), path, query, body: bodyStr });

  const qs = Object.entries(query)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");

  const res = await fetch(`${TTS.API_BASE}${path}?${qs}`, {
    method,
    headers: {
      "content-type": "application/json",
      "x-tts-access-token": accessToken,
    },
    body: bodyStr,
    cache: "no-store",
  });

  let json: TtsEnvelope<T>;
  try {
    json = (await res.json()) as TtsEnvelope<T>;
  } catch {
    throw new TtsApiError(`TikTok API returned non-JSON (HTTP ${res.status}) for ${path}`, res.status, null, null);
  }

  if (!res.ok || json.code !== 0) {
    throw new TtsApiError(
      `TikTok API error ${json.code ?? res.status}: ${json.message ?? "unknown"} (path: ${path})`,
      res.status,
      json.code ?? null,
      json.request_id ?? null
    );
  }
  return json.data;
}

/** Unsigned call to the auth host (token get/refresh). */
export async function ttsAuthFetch<T>(path: string, query: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams(query).toString();
  const res = await fetch(`${TTS.AUTH_BASE}${path}?${qs}`, { cache: "no-store" });
  const json = (await res.json()) as TtsEnvelope<T>;
  if (!res.ok || json.code !== 0) {
    throw new TtsApiError(
      `TikTok auth error ${json.code ?? res.status}: ${json.message ?? "unknown"}`,
      res.status,
      json.code ?? null,
      json.request_id ?? null
    );
  }
  return json.data;
}
