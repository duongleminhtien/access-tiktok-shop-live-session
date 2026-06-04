"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Overview", icon: "M3 13h4v8H3zM10 7h4v14h-4zM17 3h4v18h-4z" },
  { href: "/sessions", label: "Sessions", icon: "M4 5h16M4 12h16M4 19h10" },
  { href: "/compare", label: "Compare", icon: "M7 20V8m5 12V4m5 16v-7" },
  { href: "/upload", label: "Upload", icon: "M12 16V4m0 0L7 9m5-5l5 5M4 20h16" },
  { href: "/settings", label: "Settings", icon: "M12 8a4 4 0 100 8 4 4 0 000-8zm8 4a8 8 0 11-16 0 8 8 0 0116 0z" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 md:flex-col">
      {LINKS.map((l) => {
        const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors md:px-4 md:py-2.5 ${
              active
                ? "bg-white/[0.07] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                : "text-[var(--color-ink-dim)] hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={l.icon} />
            </svg>
            <span className="hidden sm:inline">{l.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
