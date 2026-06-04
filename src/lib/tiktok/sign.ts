import { createHmac } from "node:crypto";

/**
 * TikTok Shop Open Platform request signature.
 *
 * Algorithm (per TikTok Shop docs):
 *   base = app_secret + path + concat(sorted query "key"+"value") [+ body] + app_secret
 *   sign = hex(HMAC-SHA256(app_secret, base))
 *
 * `sign` and `access_token` params are excluded from the signed query string.
 * The JSON body is included only when present.
 */
export function generateSign(opts: {
  appSecret: string;
  path: string;
  query: Record<string, string | number | undefined>;
  body?: string;
}): string {
  const { appSecret, path, query, body } = opts;

  const keys = Object.keys(query)
    .filter((k) => k !== "sign" && k !== "access_token" && query[k] !== undefined)
    .sort();

  let base = appSecret + path;
  for (const k of keys) base += k + String(query[k]);
  if (body) base += body;
  base += appSecret;

  return createHmac("sha256", appSecret).update(base, "utf8").digest("hex");
}
