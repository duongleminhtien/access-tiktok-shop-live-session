import SyncButton from "@/components/SyncButton";
import { tikTokStatus } from "@/lib/tiktok/status";
import { hasDb, hasTikTokKeys, hasAuthConfig } from "@/lib/env";
import { formatVnDateTime } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const status = await tikTokStatus();

  return (
    <div className="max-w-2xl space-y-4">
      <header>
        <h1 className="text-xl font-bold">Settings</h1>
        <p className="text-sm text-[var(--color-ink-dim)]">TikTok Shop API connection & system status</p>
      </header>

      {sp.connected && (
        <div className="card border-[var(--color-good)]/40 p-4 text-sm text-[var(--color-good)]">
          ✅ TikTok Shop connected successfully! You can now use “Sync now”.
        </div>
      )}
      {sp.error && (
        <div className="card border-[var(--color-rose)]/40 p-4 text-sm text-[#ff8da6]">⚠ {sp.error}</div>
      )}

      {/* TikTok API card */}
      <section className="card p-5">
        <h2 className="mb-1 font-semibold">Official TikTok Shop API</h2>
        <p className="mb-4 text-xs text-[var(--color-ink-faint)]">
          Auto-pull live performance instead of manual file uploads.
        </p>

        {status.state === "not_configured" && (
          <div className="rounded-xl border border-[var(--color-line)] bg-black/20 p-4 text-sm text-[var(--color-ink-dim)]">
            <p className="font-medium text-white">Not configured yet — file upload still works fine.</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Register a developer app at <span className="text-white">partner.tiktokshop.com</span></li>
              <li>Set <code className="text-[var(--color-cyan)]">TTS_APP_KEY</code> + <code className="text-[var(--color-cyan)]">TTS_APP_SECRET</code> env vars on Vercel</li>
              <li>Redeploy, then come back here and click <span className="text-white">Connect TikTok Shop</span></li>
            </ol>
            <p className="mt-2 text-xs text-[var(--color-ink-faint)]">Full steps in SETUP.md (Phase 2).</p>
          </div>
        )}

        {status.state === "configured_unauthorized" && (
          <div className="space-y-3">
            <p className="text-sm text-[var(--color-ink-dim)]">
              API keys detected. Now authorize your shop — you will be sent to TikTok, log in as the shop owner and approve.
            </p>
            <a href="/api/tiktok/connect" className="btn-primary inline-flex">Connect TikTok Shop →</a>
          </div>
        )}

        {status.state === "connected" && (
          <div className="space-y-3">
            <p className="text-sm">
              <span className="text-[var(--color-good)]">● Connected</span>
              {status.shopName && <span className="text-[var(--color-ink-dim)]"> — {status.shopName}</span>}
            </p>
            <p className="text-xs text-[var(--color-ink-faint)]">
              Last sync: {status.lastSyncAt ? formatVnDateTime(new Date(status.lastSyncAt)) : "never"}
            </p>
            <SyncButton />
            <p className="text-xs text-[var(--color-ink-faint)]">
              If sync reports “endpoint not found”, update the analytics API version in{" "}
              <code>src/lib/tiktok/config.ts</code> (see SETUP.md).
            </p>
          </div>
        )}
      </section>

      {/* system checklist */}
      <section className="card p-5 text-sm">
        <h2 className="mb-3 font-semibold">System checklist</h2>
        <ul className="space-y-2">
          <Check ok={hasAuthConfig()} label="Login configured (ACCESS_PASSWORD + AUTH_SECRET)" />
          <Check ok={hasDb()} label="Database connected (DATABASE_URL)" />
          <Check ok={hasTikTokKeys()} label="TikTok API keys (TTS_APP_KEY + TTS_APP_SECRET) — optional" />
        </ul>
      </section>
    </div>
  );
}

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={ok ? "text-[var(--color-good)]" : "text-[var(--color-ink-faint)]"}>{ok ? "●" : "○"}</span>
      <span className={ok ? "" : "text-[var(--color-ink-dim)]"}>{label}</span>
    </li>
  );
}
