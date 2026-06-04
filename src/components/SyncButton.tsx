"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SyncButton({ disabled }: { disabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function sync() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; fetched?: number; inserted?: number; updated?: number; error?: string; hint?: string };
      if (res.ok && data.ok) {
        setMsg({ ok: true, text: `Synced ${data.fetched} lives — ${data.inserted} new, ${data.updated} updated.` });
        router.refresh();
      } else {
        setMsg({ ok: false, text: `${data.error ?? "Sync failed"}${data.hint ? ` — ${data.hint}` : ""}` });
      }
    } catch {
      setMsg({ ok: false, text: "Network error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button className="btn-primary" onClick={sync} disabled={busy || disabled}>
        {busy ? "Syncing…" : "Sync now"}
      </button>
      {msg && (
        <p className={`text-sm ${msg.ok ? "text-[var(--color-good)]" : "text-[#ff8da6]"}`}>{msg.text}</p>
      )}
    </div>
  );
}
