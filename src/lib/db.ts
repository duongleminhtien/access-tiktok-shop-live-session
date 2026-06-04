import { neon } from "@neondatabase/serverless";
import { databaseUrl, hasDb } from "@/lib/env";

type NeonClient = ReturnType<typeof neon>;

let client: NeonClient | null = null;

/** Lazy Neon client. Throws a clear error only when a query is attempted without DATABASE_URL. */
export function sql(): NeonClient {
  if (!client) {
    const url = databaseUrl();
    if (!url) {
      throw new Error(
        "DATABASE_URL is not set. Connect a Neon Postgres database (Vercel → Storage → Neon) and run `npm run db:push`."
      );
    }
    client = neon(url);
  }
  return client;
}

export { hasDb };

/**
 * Run a query, returning [] when the database is not configured or unreachable.
 * Used by dashboard pages so a fresh deploy shows friendly empty states, not a crash.
 */
export async function safeQuery<T>(run: (db: NeonClient) => Promise<T[]>): Promise<{ rows: T[]; dbError: string | null }> {
  if (!hasDb()) {
    return { rows: [], dbError: "Database not connected yet — see SETUP.md" };
  }
  try {
    const rows = await run(sql());
    return { rows, dbError: null };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { rows: [], dbError: message };
  }
}
