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

**Test suite:** 15/15 pass · TypeScript: clean

---

## Task 11 — Deploy (việc cần làm)

### Bước 1: Supabase setup
1. Vào https://supabase.com → tạo project mới
2. Vào **SQL Editor** → chạy lần lượt:
   - `supabase/migrations/001_articles.sql`
   - `supabase/migrations/002_market_snapshots.sql`
3. Copy **Project URL** + **anon key** + **service_role key**

### Bước 2: Google Cloud setup
1. Vào https://console.cloud.google.com → tạo project
2. Bật **Cloud Translation API**
3. Tạo **API Key** → copy

### Bước 3: Điền `.env.local`
```bash
cp .env.example .env.local
# Điền các giá trị:
# NEXT_PUBLIC_SUPABASE_URL=
# NEXT_PUBLIC_SUPABASE_ANON_KEY=
# SUPABASE_SERVICE_ROLE_KEY=
# GOOGLE_TRANSLATE_API_KEY=
# TELEGRAM_BOT_TOKEN=      (optional)
# TELEGRAM_CHAT_ID=        (optional)
# CRON_SECRET=             (tự đặt, ví dụ: openssl rand -hex 32)
# NEXT_PUBLIC_SITE_URL=    (điền sau khi deploy Vercel)
# ADMIN_EMAILS=            (email whitelist vào /admin)
```

### Bước 4: Test local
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

### Bước 5: Push GitHub + Deploy Vercel
```bash
git remote add origin https://github.com/YOUR_USERNAME/cryptovn.git
git push -u origin master
```
- Vào https://vercel.com/new → import repo → Framework: Next.js
- Thêm tất cả env vars từ `.env.local` vào Vercel Dashboard → Settings → Environment Variables
- Set `NEXT_PUBLIC_SITE_URL` = URL Vercel production

### Bước 6: GitHub Actions secrets
Vào GitHub repo → Settings → Secrets → Actions, thêm:
- `CRON_SECRET` — giống giá trị trong `.env.local`
- `SITE_URL` — URL Vercel production (ví dụ `https://cryptovn.vercel.app`)

### Bước 7: Test sau deploy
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

## Ghi chú kỹ thuật

- **Tailwind CSS v4** — không có `tailwind.config.ts`, cấu hình qua CSS (`@theme`, `@plugin` trong `globals.css`)
- **`@/*` alias** trỏ về `./*` (không phải `./src/*`) — đã fix trong `tsconfig.json`
- **Jest** cần `ts-node` — đã install (`npm install --save-dev ts-node`)
- **Telegram notify** — optional, bỏ qua nếu không set `TELEGRAM_BOT_TOKEN`
- **Google Translate quota** — ~1,200–1,400 bài/tháng trong free tier (500k ký tự)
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
