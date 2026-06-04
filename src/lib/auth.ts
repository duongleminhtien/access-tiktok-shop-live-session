/**
 * Shared-password auth with an HMAC-signed cookie.
 * Uses Web Crypto only, so it works in both Edge middleware and Node route handlers.
 */

export const COOKIE_NAME = "tl_session";
export const SESSION_DAYS = 30;

const encoder = new TextEncoder();

async function hmacHex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Cookie value format: `<expiresEpochMs>.<hmacHex>` */
export async function createSessionValue(secret: string): Promise<string> {
  const expires = Date.now() + SESSION_DAYS * 24 * 3600 * 1000;
  const sig = await hmacHex(secret, `tiklive.${expires}`);
  return `${expires}.${sig}`;
}

export async function verifySessionValue(value: string | undefined, secret: string): Promise<boolean> {
  if (!value || !secret) return false;
  const dot = value.indexOf(".");
  if (dot <= 0) return false;
  const expires = Number(value.slice(0, dot));
  const sig = value.slice(dot + 1);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  const expected = await hmacHex(secret, `tiklive.${expires}`);
  return timingSafeEqualHex(sig, expected);
}
