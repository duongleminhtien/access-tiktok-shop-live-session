# SETUP — LIVE Board

## Part A — Daily use (Upload path, works today)

### Export LIVE data from Seller Center (Vietnam)

1. Log in to **TikTok Shop Seller Center** (Trung tâm người bán)
2. Go to **Analytics / Phân tích** → **LIVE & video analytics** → **LIVE** (Phân tích LIVE)
3. Choose the date range (chọn khoảng thời gian)
4. Click **Export / Xuất dữ liệu** → download .xlsx or .csv
5. Open the dashboard → log in with the team password → **Upload** → drop the file

Notes:
- English **and** Vietnamese column headers are supported automatically.
- Safe to re-upload the same period — sessions update instead of duplicating.
- If you see a yellow **"Columns not recognized"** warning, send the column names to the dev team. Fix = add one line in `src/lib/parser/header-map.ts`.

## Part B — First deployment (one time)

```bash
# 0. Prerequisites: gh CLI + vercel CLI logged in
gh auth login
vercel login

# 1. GitHub (private — this dashboard shows revenue)
cd tiktok-live-dashboard
git init && git add -A && git commit -m "LIVE Board v1"
gh repo create tiktok-live-dashboard --private --source=. --push

# 2. Vercel project
vercel link        # personal scope → create new project "tiktok-live-dashboard"
vercel             # first preview deploy

# 3. Database: Vercel Dashboard → Storage → Create → Neon (free) → connect to project
#    This injects DATABASE_URL automatically. Then apply the schema:
vercel env pull .env.development.local
npm run db:push    # reads DATABASE_URL from env

# 4. Required env vars (Vercel → Project → Settings → Environment Variables):
#    ACCESS_PASSWORD = team password you choose
#    AUTH_SECRET     = openssl rand -hex 32
#    DATABASE_URL    = (auto-injected by Neon integration)

# 5. Production
vercel --prod
# → https://analysistiktoklivesession-th.vercel.app  (free domain)
```

> **Note — domain after deploy:** the domain `analysistiktoklivesession-th.vercel.app` was first created as a
> manual alias, so if a future deploy doesn't show up on it, re-point it:
> `vercel alias set <new-deployment-url> analysistiktoklivesession-th.vercel.app`
> (Connecting the GitHub repo in Vercel → Settings → Git makes deploys + domains fully automatic;
> requires adding GitHub as a Login Connection on your Vercel account first.)

Verify after deploy: open the URL logged-out (must redirect to /login), log in, upload a real export, check Sessions + Compare pages.

## Part C — Phase 2: activate the official TikTok Shop API (later)

1. Register as a developer at **https://partner.tiktokshop.com** (region: Vietnam) and create an app.
2. In the app settings, set the **callback / redirect URL** to
   `https://<your-project>.vercel.app/api/tiktok/callback`
   and request scope for **Data & Insights / Analytics** (+ Authorized shops).
3. Add env vars on Vercel and redeploy:
   - `TTS_APP_KEY`
   - `TTS_APP_SECRET`
   - `TTS_REDIRECT_URI` = the callback URL above
   - optional `TTS_AUTH_URL` = the exact "authorization link" Partner Center shows for your app (recommended)
4. Dashboard → **Settings** → **Connect TikTok Shop** → log in as the shop owner → approve.
   Tokens + shop cipher are stored automatically.
5. Click **Sync now**.
   - If you get **"endpoint not found / version mismatch"**: open the Partner Center docs, find the current
     **Shop LIVE performance** analytics endpoints, and update the version in
     `src/lib/tiktok/config.ts` (one file), then redeploy.
   - Field-name mapping for the API response lives in `src/lib/tiktok/lives.ts` (defensive fallbacks built in;
     check a raw row on the session detail page if numbers look wrong).

### Token model (handled automatically)
- Access token ~7 days, refresh token longer; `/api/sync` refreshes when < 1 h remains.
- Stored in the `tts_auth` single-row table.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Database not ready" banner | Neon integration not connected, or `npm run db:push` not run |
| Login always fails | `ACCESS_PASSWORD` / `AUTH_SECRET` missing on Vercel |
| Upload says "No live sessions found" | Wrong file (use the LIVE analytics export), or headers unknown → send the yellow-warning column list to dev |
| Sync 409 | Keys not set (Settings shows checklist), or shop not connected yet |
| Sync "endpoint not found" | Update analytics version in `src/lib/tiktok/config.ts` |
