"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.push("/");
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Login failed");
    } catch {
      setError("Network error — try again");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="card w-full max-w-sm p-8">
        <div className="mb-8 text-center">
          <div className="text-4xl font-black tracking-tight">
            <span className="brand-gradient">LIVE</span> Board
          </div>
          <p className="mt-2 text-sm text-[var(--color-ink-dim)]">
            TikTok Shop LIVE analytics — team access
          </p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="password"
            className="input"
            placeholder="Team password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          {error && (
            <p className="rounded-lg border border-[var(--color-rose)]/30 bg-[var(--color-rose)]/10 px-3 py-2 text-sm text-[#ff8da6]">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy || !password} className="btn-primary w-full justify-center">
            {busy ? "Checking…" : "Enter dashboard"}
          </button>
        </form>
      </div>
    </main>
  );
}
