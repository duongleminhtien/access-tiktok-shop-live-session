import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LIVE Board — TikTok Shop LIVE Analytics",
  description: "Summarize and compare your TikTok Shop live sessions: GMV, GPM, views, orders.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-[15px]">{children}</body>
    </html>
  );
}
