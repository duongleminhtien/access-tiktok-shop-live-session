/**
 * TypeScript mirror of the SQL view formulas (db/schema.sql -> live_sessions_metrics).
 * Keep both in sync — these are used for client-side chart computation.
 */

export function gpm(gmvVnd: number, views: number): number | null {
  return views > 0 ? Math.round((gmvVnd * 1000) / views) : null;
}

export function conversionRate(orders: number, views: number): number | null {
  return views > 0 ? orders / views : null;
}

export function aov(gmvVnd: number, orders: number): number | null {
  return orders > 0 ? Math.round(gmvVnd / orders) : null;
}

export function gmvPerHour(gmvVnd: number, durationSeconds: number): number | null {
  return durationSeconds > 0 ? Math.round((gmvVnd * 3600) / durationSeconds) : null;
}
