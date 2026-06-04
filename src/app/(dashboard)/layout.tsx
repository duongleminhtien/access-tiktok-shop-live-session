import Nav from "@/components/Nav";
import LogoutButton from "@/components/LogoutButton";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1400px] flex-col md:flex-row">
      {/* Sidebar (top bar on mobile) */}
      <aside className="flex items-center justify-between gap-4 border-b border-[var(--color-line)] px-4 py-3 md:w-60 md:flex-col md:items-stretch md:justify-start md:border-b-0 md:border-r md:px-4 md:py-6">
        <div className="md:mb-8 md:px-3">
          <div className="text-xl font-black tracking-tight">
            <span className="brand-gradient">LIVE</span> Board
          </div>
          <p className="hidden text-[11px] text-[var(--color-ink-faint)] md:block">TikTok Shop LIVE analytics</p>
        </div>
        <Nav />
        <div className="md:mt-auto md:px-3">
          <LogoutButton />
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
