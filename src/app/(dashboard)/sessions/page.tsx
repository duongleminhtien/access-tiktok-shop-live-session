import Link from "next/link";
import SessionsTable, { sortSessions, type SortKey } from "@/components/SessionsTable";
import { getAllSessions } from "@/lib/queries";

export const dynamic = "force-dynamic";

const VALID_SORTS: SortKey[] = ["started_at", "views", "viewers", "orders", "gmv", "gpm", "conversion", "duration"];

export default async function SessionsPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; dir?: string }>;
}) {
  const sp = await searchParams;
  const sort: SortKey = VALID_SORTS.includes(sp.sort as SortKey) ? (sp.sort as SortKey) : "started_at";
  const dir: "asc" | "desc" = sp.dir === "asc" ? "asc" : "desc";

  const { sessions, dbError } = await getAllSessions();
  const sorted = sortSessions(sessions, sort, dir);

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">All live sessions</h1>
          <p className="text-sm text-[var(--color-ink-dim)]">
            {sessions.length} session{sessions.length === 1 ? "" : "s"} · click a column to sort
          </p>
        </div>
        <Link href="/upload" className="btn-primary">+ Upload export</Link>
      </header>

      {dbError && (
        <div className="card border-[var(--color-warn)]/30 p-4 text-sm text-[var(--color-ink-dim)]">{dbError}</div>
      )}

      {sessions.length === 0 && !dbError ? (
        <div className="card p-10 text-center text-sm text-[var(--color-ink-dim)]">
          No sessions yet — <Link className="text-[var(--color-cyan)] underline" href="/upload">upload your first Seller Center export</Link>.
        </div>
      ) : (
        <SessionsTable sessions={sorted} sort={sort} dir={dir} />
      )}
    </div>
  );
}
