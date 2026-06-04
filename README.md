# LIVE Board — TikTok Shop LIVE Analytics

Internal dashboard to **summarize and compare TikTok Shop live sessions**: GMV, GPM, views, viewers, orders, conversion, AOV, GMV/hour, plus rankings, trends, and a best-time-slot heatmap. Vietnam market (VND, GMT+7).

## Two ways to get data in

| Path | Status | How |
|---|---|---|
| **Upload** | ✅ works now | Export LIVE analytics from Seller Center (.xlsx/.csv, EN or VI headers) → drag-drop on the Upload page |
| **Official API** | 💤 built, dormant | Register a partner app on partner.tiktokshop.com → set env keys → Connect → "Sync now" (see SETUP.md Phase 2) |

Re-uploading the same sessions never duplicates — rows upsert on a dedupe key (live ID, or start-time minute).

## Stack

Next.js 15 (App Router) · Tailwind v4 · Neon Postgres (`@neondatabase/serverless`, plain SQL) · SheetJS · Recharts · Zod · Vitest. Shared-password login (HMAC cookie) protects every page and API route.

## Local development

```bash
npm install
cp .env.example .env          # fill ACCESS_PASSWORD, AUTH_SECRET, DATABASE_URL
npm run db:push               # apply db/schema.sql to Neon
npm run dev
```

Run tests: `npm test` (parser EN+VI fixtures, VND money formats, VN time, dedupe, API signing).

## Project map

```
src/lib/parser/header-map.ts   ★ EN+VI export column dictionary (1-line fix per new column)
src/lib/parser/parse-spreadsheet.ts  file → normalized sessions
src/lib/tiktok/config.ts       ★ ALL TikTok endpoint paths/versions (fix here if API version differs)
src/lib/tiktok/sign.ts         HMAC-SHA256 request signing
src/lib/store.ts               single upsert path for both sources
db/schema.sql                  live_sessions + metrics VIEW + tts_auth
src/app/(dashboard)/           overview · sessions · compare · upload · settings
```

## Deploy (Vercel)

See `SETUP.md` for the full runbook: GitHub repo → Vercel project → Neon Marketplace storage → env vars → `vercel --prod`.
