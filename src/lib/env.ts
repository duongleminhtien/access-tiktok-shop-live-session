/**
 * Centralized, lazy environment access.
 * Nothing here throws at import/build time — only when actually used.
 */

export function accessPassword(): string {
  return process.env.ACCESS_PASSWORD ?? "";
}

export function authSecret(): string {
  return process.env.AUTH_SECRET ?? "";
}

export function databaseUrl(): string {
  return process.env.DATABASE_URL ?? "";
}

export function hasDb(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function hasAuthConfig(): boolean {
  return Boolean(process.env.ACCESS_PASSWORD && process.env.AUTH_SECRET);
}

export function ttsAppKey(): string {
  return process.env.TTS_APP_KEY ?? "";
}

export function ttsAppSecret(): string {
  return process.env.TTS_APP_SECRET ?? "";
}

export function ttsRedirectUri(): string {
  return process.env.TTS_REDIRECT_URI ?? "";
}

export function hasTikTokKeys(): boolean {
  return Boolean(process.env.TTS_APP_KEY && process.env.TTS_APP_SECRET);
}
