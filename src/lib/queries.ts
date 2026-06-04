import { safeQuery } from "@/lib/db";
import { toSession, type Session, type SessionRow } from "@/lib/store";

export async function getAllSessions(): Promise<{ sessions: Session[]; dbError: string | null }> {
  const { rows, dbError } = await safeQuery<SessionRow>(
    (db) =>
      db`SELECT * FROM live_sessions_metrics
         ORDER BY started_at DESC NULLS LAST, id DESC` as unknown as Promise<SessionRow[]>
  );
  return { sessions: rows.map(toSession), dbError };
}

export async function getSessionById(
  id: string
): Promise<{ session: Session | null; raw: Record<string, unknown> | null; dbError: string | null }> {
  const { rows, dbError } = await safeQuery<SessionRow & { raw_data: Record<string, unknown> | null }>(
    (db) =>
      db`SELECT * FROM live_sessions_metrics WHERE id = ${id}` as unknown as Promise<
        (SessionRow & { raw_data: Record<string, unknown> | null })[]
      >
  );
  const row = rows[0];
  return { session: row ? toSession(row) : null, raw: row?.raw_data ?? null, dbError };
}
