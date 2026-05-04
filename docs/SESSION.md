# CryptoVN — Session Tracker

**Project root:** `/Users/vanhuy/cryptovn/`  
**Stack:** Next.js 16 (App Router) · Tailwind CSS v4 · Supabase · TypeScript  
**Plan file:** `docs/plans/2026-05-01-finance-crypto-news-vn.md`  
**Design spec:** `docs/specs/2026-05-01-finance-crypto-news-vn-design.md`  
**Design mockup:** `design/index.html`

---

## Trạng thái Tasks

| # | Task | Status | Commit |
|---|---|---|---|
| 1 | Project scaffold + types + config | ✅ Done | `d858ca1` |
| 2 | Database migrations (articles + market_snapshots) | ✅ Done | `bc312cd` |
| 3 | Supabase clients + auth middleware | ✅ Done | `73f5724` |
| 4 | Slugify utility + tests | ✅ Done | `1c88470` |
| 5 | RSS crawler (CoinDesk, CoinTelegraph, Decrypt) + tests | ✅ Done | `130db3c` |
| 6 | Google Translate module + tests | ✅ Done | `b0ef4ba` |
| 7 | Market data (CoinGecko, Fear&Greed) + Telegram + tests | ✅ Done | `b368e43` |
| 8 | Cron API routes + GitHub Actions workflow | ✅ Done | `e6a0978` |
| 9 | Admin panel (review / publish / reject) | ✅ Done | `4974233` |
| 10 | Public pages (/, /tin-tuc, /thi-truong) + root layout | ✅ Done | `96c8ae0` |
| 11 | Deploy to Vercel | ⏳ Pending | — |
| 12 | Homepage redesign + theme toggle + ticker | ✅ Done | `61199b7` |
| 13 | Redesign /tin-tuc, /thi-truong, /login | ✅ Done | `3bfdecb` |
| 14 | Real article thumbnails + 404 fallback (SafeImage) | ✅ Done | `37d5caa` |
| 15 | Full body via Readability + lazy admin translate | ✅ Done | `30a6c88` |
| 16 | Tier 1 crawler improvements (retry + sources + observability) | ✅ Done | — |

**Test suite:** 23/23 pass · TypeScript: clean

---

## Task 11 — Deploy (việc cần làm)

### Bước 1: Supabase setup
1. Vào https://supabase.com → tạo project mới
2. Vào **SQL Editor** → chạy lần lượt:
   - `supabase/migrations/001_articles.sql`
   - `supabase/migrations/002_market_snapshots.sql`
3. Copy **Project URL** + **anon key** + **service_role key**

### Bước 2: Điền `.env.local`
```bash
cp .env.example .env.local
# Điền các giá trị:
# NEXT_PUBLIC_SUPABASE_URL=
# NEXT_PUBLIC_SUPABASE_ANON_KEY=
# SUPABASE_SERVICE_ROLE_KEY=
# TELEGRAM_BOT_TOKEN=      (optional)
# TELEGRAM_CHAT_ID=        (optional)
# CRON_SECRET=             (tự đặt, ví dụ: openssl rand -hex 32)
# NEXT_PUBLIC_SITE_URL=    (điền sau khi deploy Vercel)
# ADMIN_EMAILS=            (email whitelist vào /admin)
```

### Bước 3: Test local
```bash
cd /Users/vanhuy/cryptovn
npm run dev
# Kiểm tra:
# http://localhost:3000       — homepage
# http://localhost:3000/tin-tuc
# http://localhost:3000/thi-truong
# http://localhost:3000/login
# http://localhost:3000/admin → redirect về /login
```

### Bước 4: Push GitHub + Deploy Vercel
```bash
git remote add origin https://github.com/YOUR_USERNAME/cryptovn.git
git push -u origin master
```
- Vào https://vercel.com/new → import repo → Framework: Next.js
- Thêm tất cả env vars từ `.env.local` vào Vercel Dashboard → Settings → Environment Variables
- Set `NEXT_PUBLIC_SITE_URL` = URL Vercel production

### Bước 5: GitHub Actions secrets
Vào GitHub repo → Settings → Secrets → Actions, thêm:
- `CRON_SECRET` — giống giá trị trong `.env.local`
- `SITE_URL` — URL Vercel production (ví dụ `https://cryptovn.vercel.app`)

### Bước 6: Test sau deploy
```bash
# Test crawl
curl -X GET \
  -H "x-cron-secret: YOUR_CRON_SECRET" \
  https://your-site.vercel.app/api/cron/crawl

# Test market snapshot
curl -X GET \
  -H "x-cron-secret: YOUR_CRON_SECRET" \
  https://your-site.vercel.app/api/cron/market
```

---

## Tier 1 crawler — DONE

| # | Task | Status |
|---|---|---|
| 14 | `lib/utils/retry.ts` (retry + exponential backoff + jitter) | ✅ |
| 15 | Wire retry vào `extract.ts` + RSS `parseURL` | ✅ |
| 16 | Thêm 4 sources: TheBlock, Bitcoin Magazine, CryptoSlate, BeInCrypto (7 feeds tổng) | ✅ |
| 17 | `crawlFeeds` → `{ items, stats }`, route log JSON + `notifyCrawlAlert` | ✅ |
| 18 | Tests: retry (4) + crawler stats (3 cases) — 23/23 pass | ✅ |
| 19 | Commit | ✅ `9530c3a` |

**Triển khai:**
- `retry(fn, { attempts: 3, baseDelayMs: 500, maxDelayMs: 4000, shouldRetry? })` với exponential + 50–100% jitter
- `CrawlStats = { feedsAttempted, feedsFailed, itemsConsidered, extractFailed, failedFeeds[] }`
- Route bổ sung `dupSkipped` + `translateFailed` runtime, `console.log('[crawl] stats', JSON.stringify(...))`
- Alert khi `feedsFailed > 0` HOẶC `(extractFailed + translateFailed) / itemsConsidered > 0.3`
- Translate được wrap try/catch — fail không break loop, count vào `translateFailed`

---

## Ý tưởng cải tiến crawler (đã thảo luận)

### TIER 1 — High value, low effort
- **a.** Thêm sources (TheBlock, BTC Magazine, CryptoSlate, BeInCrypto)
- **b.** Robust dedupe (canonical URL, strip UTM, normalize subdomain)
- **c.** Logging + observability (stats per crawl, Telegram alert nếu failure cao)
- **d.** Retry với exponential backoff cho mọi network call

### TIER 2 — Medium effort
- **e.** Quality filters (skip < 500 chars, skip "[Sponsored]", skip dup-title trong cùng crawl)
- **f.** Better thumbnail extraction (og:image, twitter:image, JSON-LD) — cứu Decrypt 0% thumbnail
- **g.** Per-source crawl cadence (last_crawled_at)

### TIER 3 — High effort, high value
- **h.** Cross-source dedup by content similarity (Jaccard / Levenshtein title)
- **i.** AI-powered VN summary thay Google Translate (~$0.001/bài, chất lượng tốt hơn)
- **j.** Auto-publish trusted sources

### TIER 4 — Nice-to-have
- **k.** Image proxy/CDN cache (fix CoinTelegraph 404 chronically)
- **l.** Topic categorization (Bitcoin/Eth/DeFi/Reg)
- **m.** Trending detection (cùng topic ở nhiều sources)

---

## Hướng đi sau Tier 1 (chưa quyết)

| Option | Mô tả | Effort |
|---|---|---|
| **A** | Mở rộng ticker (CoinGecko top-10 thay vì hardcode `$--`, schema thêm `prices_jsonb` vào market_snapshots) | ~1 giờ |
| **B** | Redesign admin pages (`/admin`, `/admin/articles`, `/admin/articles/[id]`, `/admin/market`) | ~1.5 giờ |
| **C** | Task 11 — Deploy Vercel + GitHub Actions cron | ~30 phút setup, ~30 phút verify |
| **D** | Crawler Tier 2 (e + f + g) | ~1.5 giờ |

---

## Manual Translation Refactor — DONE

- Google Translate API removed from crawl/admin flow.
- Crawler now creates English-only pending articles.
- Admin manually fills `title_vi`, `content_vi`, and `summary_vi`.
- Publish validates required VN fields, generates unique slug, and sets `translated_at`.
- Existing VN fields are wiped by `supabase/migrations/003_manual_translation.sql`.

---

---

## Trạng thái dữ liệu hiện tại (DB Supabase)

- **30 articles** total: 16 published + 14 pending
- Source distribution: CoinDesk 10, CoinTelegraph 10, Decrypt 10
- Thumbnails: 20/30 có (CoinDesk + CoinTelegraph 10/10, Decrypt 0/10 — cần Tier 2 fix)
- 1 market_snapshot: BTC $78,251 / ETH $2,305 / F&G 39 (Fear)

---

## Local artifacts (chưa commit)

- `scripts/bulk-publish.ts` — seed/admin tool one-off, có thể dùng để re-publish khi cần
  - Chạy: `npx tsx scripts/bulk-publish.ts` (publishes 5 latest pending từ mỗi source + lazy translate body)
- `homepage-*.png`, `tin-tuc-*.png`, ... — playwright screenshots (đã `.gitignore /*.png`)
- `.playwright-mcp/` — MCP browser session data (đã `.gitignore`)

**Đề xuất:** commit `scripts/bulk-publish.ts` vào repo cho tương lai (rename → `scripts/seed-publish.ts`?), hoặc `.gitignore /scripts/` nếu muốn giữ private.

---

## Khi tiếp tục

1. Restart dev: `cd /Users/vanhuy/cryptovn && npm run dev`
2. Verify DB còn data: `curl ".../rest/v1/articles?status=eq.published&select=count" -H "..."`
3. Resume task 14 → 19 theo thứ tự (Tier 1 crawler combo)
4. Sau Tier 1: hỏi user chọn A/B/C/D

---

## Ghi chú kỹ thuật

- **Tailwind CSS v4** — không có `tailwind.config.ts`, cấu hình qua CSS (`@theme`, `@plugin` trong `globals.css`)
- **`@/*` alias** trỏ về `./*` (không phải `./src/*`) — đã fix trong `tsconfig.json`
- **Jest** cần `ts-node` — đã install (`npm install --save-dev ts-node`)
- **Telegram notify** — optional, bỏ qua nếu không set `TELEGRAM_BOT_TOKEN`
- **Supabase** — dùng free tier (500MB ≈ 50k–100k bài)
- **Database** — giữ Supabase (không dùng DynamoDB), đã confirm trong session này

---

## Cấu trúc file hiện tại

```
/Users/vanhuy/cryptovn/
├── app/
│   ├── admin/          # Admin panel (layout, articles, market)
│   ├── api/
│   │   ├── admin/articles/[id]/route.ts
│   │   └── cron/crawl + market/route.ts
│   ├── login/page.tsx
│   ├── tin-tuc/        # News list + [slug] detail
│   ├── thi-truong/     # Market dashboard
│   ├── layout.tsx
│   ├── page.tsx        # Homepage
│   └── globals.css
├── components/
│   ├── ArticleCard.tsx
│   ├── ArticleEditor.tsx
│   ├── FearGreedWidget.tsx
│   └── PriceBanner.tsx
├── lib/
│   ├── market/         # coingecko.ts, feargreed.ts
│   ├── rss/            # crawler.ts
│   ├── supabase/       # client.ts, server.ts, admin.ts
│   ├── telegram/       # notify.ts
│   ├── translate/      # google.ts
│   ├── utils/          # slugify.ts
│   └── types.ts
├── supabase/migrations/
│   ├── 001_articles.sql
│   └── 002_market_snapshots.sql
├── __tests__/          # 15 tests, all pass
├── .github/workflows/cron.yml
├── design/index.html   # HTML mockup (dark mode)
├── docs/
│   ├── plans/
│   ├── specs/
│   └── SESSION.md      ← file này
└── .env.example
```
