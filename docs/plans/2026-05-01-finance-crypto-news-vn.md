# Finance & Crypto News VN — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vietnamese Finance & Crypto news website that auto-crawls English RSS feeds, AI-translates to Vietnamese, queues for editor review, and displays published articles with a market data dashboard.

**Architecture:** Next.js 14 App Router on Vercel. Supabase for PostgreSQL + Auth. GitHub Actions runs hourly to crawl RSS, translate via Google Translate API, notify editors via Telegram. Admin panel built into Next.js protected by Supabase Auth magic link.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, @supabase/ssr, rss-parser, Google Cloud Translation API v2, CoinGecko API v3, Alternative.me API, Telegram Bot API, Jest + ts-jest, GitHub Actions

---

## File Map

```
finance-crypto-vn/
├── app/
│   ├── layout.tsx                          # Root layout + nav + footer
│   ├── page.tsx                            # Homepage
│   ├── login/page.tsx                      # Magic link login
│   ├── tin-tuc/
│   │   ├── page.tsx                        # News list with pagination
│   │   └── [slug]/page.tsx                 # News detail
│   ├── thi-truong/page.tsx                 # Market dashboard
│   ├── admin/
│   │   ├── layout.tsx                      # Admin nav
│   │   ├── page.tsx                        # Redirect → /admin/articles
│   │   ├── articles/page.tsx               # Pending articles list
│   │   ├── articles/[id]/page.tsx          # Article review
│   │   └── market/page.tsx                 # Market snapshots history
│   └── api/
│       ├── cron/crawl/route.ts             # RSS crawl + translate
│       ├── cron/market/route.ts            # Market snapshot
│       └── admin/articles/[id]/route.ts    # Publish/reject PATCH
├── components/
│   ├── FearGreedWidget.tsx
│   ├── PriceBanner.tsx
│   ├── ArticleCard.tsx
│   └── ArticleEditor.tsx                   # Client component for review
├── lib/
│   ├── types.ts                            # Shared types
│   ├── supabase/
│   │   ├── client.ts                       # Browser client
│   │   ├── server.ts                       # Server client (cookies)
│   │   └── admin.ts                        # Service role client (cron)
│   ├── rss/crawler.ts                      # RSS feed crawler
│   ├── translate/google.ts                 # Google Translate wrapper
│   ├── market/coingecko.ts                 # CoinGecko API
│   ├── market/feargreed.ts                 # Alternative.me API
│   ├── telegram/notify.ts                  # Telegram bot
│   └── utils/slugify.ts                    # Vietnamese → URL slug
├── middleware.ts                            # Protect /admin routes
├── supabase/migrations/
│   ├── 001_articles.sql
│   └── 002_market_snapshots.sql
├── __tests__/lib/
│   ├── utils/slugify.test.ts
│   ├── rss/crawler.test.ts
│   ├── translate/google.test.ts
│   ├── market/coingecko.test.ts
│   ├── market/feargreed.test.ts
│   └── telegram/notify.test.ts
├── .github/workflows/cron.yml
├── .env.example
├── jest.config.ts
└── next.config.ts
```

---

### Task 1: Project Init + Types

**Files:**
- Create: `finance-crypto-vn/` (run from parent directory)
- Create: `jest.config.ts`
- Create: `.env.example`
- Create: `next.config.ts`
- Create: `lib/types.ts`

- [ ] **Step 1: Scaffold Next.js project**

```bash
npx create-next-app@latest finance-crypto-vn \
  --typescript --tailwind --eslint --app \
  --src-dir=false --import-alias="@/*" --no-git
cd finance-crypto-vn
```

- [ ] **Step 2: Install dependencies**

```bash
npm install @supabase/supabase-js @supabase/ssr rss-parser
npm install --save-dev jest @types/jest ts-jest @testing-library/react @testing-library/jest-dom
npm install @tailwindcss/typography
```

- [ ] **Step 3: Write `jest.config.ts`**

```typescript
import type { Config } from 'jest'

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
  testMatch: ['**/__tests__/**/*.test.ts'],
}

export default config
```

- [ ] **Step 4: Write `.env.example`**

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_TRANSLATE_API_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
CRON_SECRET=
NEXT_PUBLIC_SITE_URL=https://yoursite.vercel.app
ADMIN_EMAILS=admin@example.com
```

Copy to `.env.local` and fill in values.

- [ ] **Step 5: Write `lib/types.ts`**

```typescript
export type ArticleStatus = 'pending' | 'published' | 'rejected'

export interface Article {
  id: string
  title_en: string
  title_vi: string
  content_en: string
  content_vi: string
  summary_vi: string
  source_url: string
  source_name: string
  slug: string
  thumbnail: string | null
  status: ArticleStatus
  translated_at: string
  published_at: string | null
  created_at: string
}

export interface MarketSnapshot {
  id: string
  fear_greed: number
  fear_greed_label: string
  btc_price: number
  eth_price: number
  btc_dominance: number
  total_market_cap: number
  recorded_at: string
}

export interface RSSItem {
  title: string
  content: string
  link: string
  sourceName: string
  thumbnail: string | null
  pubDate: string
}
```

- [ ] **Step 6: Update `next.config.ts` to allow external images**

```typescript
import type { NextConfig } from 'next'

const config: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
}

export default config
```

- [ ] **Step 7: Add typography plugin to `tailwind.config.ts`**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [require('@tailwindcss/typography')],
}

export default config
```

- [ ] **Step 8: Commit**

```bash
git init && git add .
git commit -m "feat: project scaffold with types and config"
```

---

### Task 2: Database Migrations

**Files:**
- Create: `supabase/migrations/001_articles.sql`
- Create: `supabase/migrations/002_market_snapshots.sql`

- [ ] **Step 1: Create Supabase project**

Go to https://supabase.com → New project. Copy the Project URL and keys into `.env.local`.

- [ ] **Step 2: Write `supabase/migrations/001_articles.sql`**

```sql
create type article_status as enum ('pending', 'published', 'rejected');

create table articles (
  id              uuid primary key default gen_random_uuid(),
  title_en        text not null,
  title_vi        text not null,
  content_en      text not null,
  content_vi      text not null,
  summary_vi      text not null,
  source_url      text not null unique,
  source_name     text not null,
  slug            text not null unique,
  thumbnail       text,
  status          article_status not null default 'pending',
  translated_at   timestamptz not null default now(),
  published_at    timestamptz,
  created_at      timestamptz not null default now()
);

alter table articles enable row level security;

create policy "Public read published"
  on articles for select using (status = 'published');

create policy "Authenticated manage all"
  on articles for all using (auth.role() = 'authenticated');
```

- [ ] **Step 3: Write `supabase/migrations/002_market_snapshots.sql`**

```sql
create table market_snapshots (
  id                uuid primary key default gen_random_uuid(),
  fear_greed        integer not null check (fear_greed between 0 and 100),
  fear_greed_label  text not null,
  btc_price         numeric not null,
  eth_price         numeric not null,
  btc_dominance     numeric not null,
  total_market_cap  numeric not null,
  recorded_at       timestamptz not null default now()
);

alter table market_snapshots enable row level security;

create policy "Public read snapshots"
  on market_snapshots for select using (true);

create policy "Authenticated insert snapshots"
  on market_snapshots for insert with check (auth.role() = 'authenticated');
```

- [ ] **Step 4: Run migrations**

In Supabase Dashboard → SQL Editor, paste and run each file in order.

- [ ] **Step 5: Commit**

```bash
git add supabase/
git commit -m "feat: database migrations for articles and market_snapshots"
```

---

### Task 3: Supabase Clients + Auth Middleware

**Files:**
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/admin.ts`
- Create: `middleware.ts`
- Create: `app/login/page.tsx`

- [ ] **Step 1: Write `lib/supabase/client.ts`**

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 2: Write `lib/supabase/server.ts`**

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

- [ ] **Step 3: Write `lib/supabase/admin.ts`**

```typescript
import { createClient } from '@supabase/supabase-js'

export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}
```

- [ ] **Step 4: Write `middleware.ts`**

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    const adminEmails = (process.env.ADMIN_EMAILS ?? '')
      .split(',').map(e => e.trim())
    if (!adminEmails.includes(user.email ?? '')) {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return response
}

export const config = { matcher: ['/admin/:path*'] }
```

- [ ] **Step 5: Write `app/login/page.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/admin` },
    })
    setSent(true)
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-xl border p-8 w-full max-w-sm">
        <h1 className="text-xl font-bold mb-6">Đăng nhập Admin</h1>
        {sent ? (
          <p className="text-green-600 text-sm">Kiểm tra email để đăng nhập.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email" value={email} required
              onChange={e => setEmail(e.target.value)}
              placeholder="Email của bạn"
              className="w-full rounded border p-3 text-sm"
            />
            <button type="submit"
              className="w-full bg-blue-600 text-white rounded py-3 text-sm font-medium hover:bg-blue-700">
              Gửi magic link
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add lib/supabase/ middleware.ts app/login/
git commit -m "feat: supabase clients and admin auth middleware"
```

---

### Task 4: Slugify Utility

**Files:**
- Create: `lib/utils/slugify.ts`
- Create: `__tests__/lib/utils/slugify.test.ts`

- [ ] **Step 1: Write failing test `__tests__/lib/utils/slugify.test.ts`**

```typescript
import { slugify } from '@/lib/utils/slugify'

describe('slugify', () => {
  it('converts Vietnamese to ASCII', () => {
    expect(slugify('Bitcoin tăng mạnh')).toBe('bitcoin-tang-manh')
  })
  it('replaces spaces with hyphens', () => {
    expect(slugify('hello world')).toBe('hello-world')
  })
  it('removes special characters', () => {
    expect(slugify('Bitcoin: $100,000!')).toBe('bitcoin-100000')
  })
  it('collapses multiple hyphens', () => {
    expect(slugify('a  b   c')).toBe('a-b-c')
  })
  it('limits to 100 characters', () => {
    expect(slugify('a'.repeat(200)).length).toBeLessThanOrEqual(100)
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
npx jest __tests__/lib/utils/slugify.test.ts
```

Expected: `Cannot find module '@/lib/utils/slugify'`

- [ ] **Step 3: Write `lib/utils/slugify.ts`**

```typescript
const VI_MAP: Record<string, string> = {
  à:'a',á:'a',ả:'a',ã:'a',ạ:'a',
  ă:'a',ằ:'a',ắ:'a',ẳ:'a',ẵ:'a',ặ:'a',
  â:'a',ầ:'a',ấ:'a',ẩ:'a',ẫ:'a',ậ:'a',
  è:'e',é:'e',ẻ:'e',ẽ:'e',ẹ:'e',
  ê:'e',ề:'e',ế:'e',ể:'e',ễ:'e',ệ:'e',
  ì:'i',í:'i',ỉ:'i',ĩ:'i',ị:'i',
  ò:'o',ó:'o',ỏ:'o',õ:'o',ọ:'o',
  ô:'o',ồ:'o',ố:'o',ổ:'o',ỗ:'o',ộ:'o',
  ơ:'o',ờ:'o',ớ:'o',ở:'o',ỡ:'o',ợ:'o',
  ù:'u',ú:'u',ủ:'u',ũ:'u',ụ:'u',
  ư:'u',ừ:'u',ứ:'u',ử:'u',ữ:'u',ự:'u',
  ỳ:'y',ý:'y',ỷ:'y',ỹ:'y',ỵ:'y',
  đ:'d',
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .split('').map(c => VI_MAP[c] ?? c).join('')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .slice(0, 100)
}
```

- [ ] **Step 4: Run test — expect PASS**

```bash
npx jest __tests__/lib/utils/slugify.test.ts
```

Expected: 5 tests pass.

- [ ] **Step 5: Commit**

```bash
git add lib/utils/ __tests__/lib/utils/
git commit -m "feat: Vietnamese slugify utility"
```

---

### Task 5: RSS Crawler

**Files:**
- Create: `lib/rss/crawler.ts`
- Create: `__tests__/lib/rss/crawler.test.ts`

- [ ] **Step 1: Write failing test `__tests__/lib/rss/crawler.test.ts`**

```typescript
import { crawlFeeds } from '@/lib/rss/crawler'

jest.mock('rss-parser', () =>
  jest.fn().mockImplementation(() => ({
    parseURL: jest.fn().mockResolvedValue({
      items: [{
        title: 'Bitcoin hits high',
        link: 'https://coindesk.com/article/1',
        contentSnippet: 'Bitcoin reached a new all-time high.',
        pubDate: '2026-05-01T10:00:00Z',
      }],
    }),
  }))
)

describe('crawlFeeds', () => {
  it('returns array of RSS items', async () => {
    const items = await crawlFeeds()
    expect(Array.isArray(items)).toBe(true)
    expect(items.length).toBeGreaterThan(0)
  })

  it('each item has required fields', async () => {
    const items = await crawlFeeds()
    for (const item of items) {
      expect(item.title).toBeTruthy()
      expect(item.link).toBeTruthy()
      expect(item.sourceName).toBeTruthy()
      expect(typeof item.content).toBe('string')
    }
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
npx jest __tests__/lib/rss/crawler.test.ts
```

- [ ] **Step 3: Write `lib/rss/crawler.ts`**

```typescript
import Parser from 'rss-parser'
import { RSSItem } from '@/lib/types'

type FeedItem = Parser.Item & {
  'media:content'?: { $?: { url?: string } }
}

const parser = new Parser<Record<string, unknown>, FeedItem>({
  customFields: { item: [['media:content', 'media:content']] },
})

const FEEDS = [
  { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', name: 'CoinDesk' },
  { url: 'https://cointelegraph.com/rss', name: 'CoinTelegraph' },
  { url: 'https://decrypt.co/feed', name: 'Decrypt' },
]

function extractThumbnail(item: FeedItem): string | null {
  const url = item['media:content']?.$?.url
  if (url) return url
  const match = (item.content ?? '').match(/<img[^>]+src="([^"]+)"/)
  return match?.[1] ?? null
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export async function crawlFeeds(): Promise<RSSItem[]> {
  const results: RSSItem[] = []
  await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const parsed = await parser.parseURL(feed.url)
      for (const item of parsed.items.slice(0, 10)) {
        if (!item.title || !item.link) continue
        results.push({
          title: item.title,
          content: stripHtml(item.contentSnippet ?? item.content ?? ''),
          link: item.link,
          sourceName: feed.name,
          thumbnail: extractThumbnail(item),
          pubDate: item.pubDate ?? new Date().toISOString(),
        })
      }
    })
  )
  return results
}
```

- [ ] **Step 4: Run test — expect PASS**

```bash
npx jest __tests__/lib/rss/crawler.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add lib/rss/ __tests__/lib/rss/
git commit -m "feat: RSS crawler for CoinDesk, CoinTelegraph, Decrypt"
```

---

### Task 6: Google Translate Module

**Files:**
- Create: `lib/translate/google.ts`
- Create: `__tests__/lib/translate/google.test.ts`

- [ ] **Step 1: Write failing test `__tests__/lib/translate/google.test.ts`**

```typescript
import { translateText, translateArticle } from '@/lib/translate/google'
import { RSSItem } from '@/lib/types'

global.fetch = jest.fn()

const mockFetch = (text: string) =>
  (fetch as jest.Mock).mockResolvedValueOnce({
    ok: true,
    json: async () => ({ data: { translations: [{ translatedText: text }] } }),
  })

describe('translateText', () => {
  it('returns translated text', async () => {
    mockFetch('Bitcoin tăng cao')
    const result = await translateText('Bitcoin hits high')
    expect(result).toBe('Bitcoin tăng cao')
  })

  it('throws on API error', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 403 })
    await expect(translateText('test')).rejects.toThrow('403')
  })
})

describe('translateArticle', () => {
  it('returns translated fields and slug', async () => {
    mockFetch('Bitcoin tăng cao')
    mockFetch('Nội dung bài viết.')

    const item: RSSItem = {
      title: 'Bitcoin hits high', content: 'Article content.',
      link: 'https://coindesk.com/1', sourceName: 'CoinDesk',
      thumbnail: null, pubDate: '2026-05-01T10:00:00Z',
    }

    const result = await translateArticle(item)
    expect(result.title_vi).toBe('Bitcoin tăng cao')
    expect(result.slug).toContain('bitcoin-tang-cao')
    expect(result.summary_vi).toBeTruthy()
    expect(result.content_vi).toBe('Nội dung bài viết.')
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
npx jest __tests__/lib/translate/google.test.ts
```

- [ ] **Step 3: Write `lib/translate/google.ts`**

```typescript
import { RSSItem } from '@/lib/types'
import { slugify } from '@/lib/utils/slugify'

const API_URL = 'https://translation.googleapis.com/language/translate/v2'

export async function translateText(text: string, target = 'vi'): Promise<string> {
  const res = await fetch(`${API_URL}?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: text, source: 'en', target, format: 'text' }),
  })
  if (!res.ok) throw new Error(`Google Translate error: ${res.status}`)
  const data = await res.json()
  return data.data.translations[0].translatedText as string
}

export async function translateArticle(item: RSSItem): Promise<{
  title_vi: string
  content_vi: string
  summary_vi: string
  slug: string
}> {
  const [title_vi, content_vi] = await Promise.all([
    translateText(item.title),
    translateText(item.content),
  ])
  const summary_vi = content_vi.split('. ').slice(0, 5).join('. ').trimEnd() + '.'
  const slug = `${slugify(title_vi)}-${Date.now()}`
  return { title_vi, content_vi, summary_vi, slug }
}
```

- [ ] **Step 4: Run test — expect PASS**

```bash
npx jest __tests__/lib/translate/google.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add lib/translate/ __tests__/lib/translate/
git commit -m "feat: Google Translate wrapper with article translation"
```

---

### Task 7: Market Data + Telegram

**Files:**
- Create: `lib/market/coingecko.ts`
- Create: `lib/market/feargreed.ts`
- Create: `lib/telegram/notify.ts`
- Create: `__tests__/lib/market/coingecko.test.ts`
- Create: `__tests__/lib/market/feargreed.test.ts`
- Create: `__tests__/lib/telegram/notify.test.ts`

- [ ] **Step 1: Write failing tests**

`__tests__/lib/market/coingecko.test.ts`:
```typescript
import { fetchCoinData } from '@/lib/market/coingecko'
global.fetch = jest.fn()

describe('fetchCoinData', () => {
  it('returns prices and global data', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ bitcoin: { usd: 95000 }, ethereum: { usd: 3500 } }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { market_cap_percentage: { btc: 55.2 }, total_market_cap: { usd: 3e12 } } }) })
    const result = await fetchCoinData()
    expect(result.btcPrice).toBe(95000)
    expect(result.ethPrice).toBe(3500)
    expect(result.btcDominance).toBe(55.2)
  })

  it('throws on API error', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false })
    await expect(fetchCoinData()).rejects.toThrow('CoinGecko')
  })
})
```

`__tests__/lib/market/feargreed.test.ts`:
```typescript
import { fetchFearGreed } from '@/lib/market/feargreed'
global.fetch = jest.fn()

describe('fetchFearGreed', () => {
  it('returns value and label', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: [{ value: '72', value_classification: 'Greed' }] }),
    })
    const result = await fetchFearGreed()
    expect(result.value).toBe(72)
    expect(result.label).toBe('Greed')
  })
})
```

`__tests__/lib/telegram/notify.test.ts`:
```typescript
import { notifyEditor } from '@/lib/telegram/notify'
import { Article } from '@/lib/types'
global.fetch = jest.fn()

const mockArticle: Article = {
  id: 'uuid-123', title_en: 'BTC high', title_vi: 'Bitcoin tăng cao',
  content_en: 'Content', content_vi: 'Nội dung', summary_vi: 'Tóm tắt',
  source_url: 'https://coindesk.com/1', source_name: 'CoinDesk',
  slug: 'bitcoin-tang-cao', thumbnail: null, status: 'pending',
  translated_at: '2026-05-01T10:00:00Z', published_at: null,
  created_at: '2026-05-01T10:00:00Z',
}

describe('notifyEditor', () => {
  beforeEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token'
    process.env.TELEGRAM_CHAT_ID = '12345'
    ;(fetch as jest.Mock).mockResolvedValue({ ok: true })
  })

  it('calls telegram API', async () => {
    await notifyEditor(mockArticle, 'https://mysite.com')
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('test-token/sendMessage'),
      expect.objectContaining({ method: 'POST' })
    )
  })

  it('skips when env vars missing', async () => {
    delete process.env.TELEGRAM_BOT_TOKEN
    delete process.env.TELEGRAM_CHAT_ID
    await notifyEditor(mockArticle, 'https://mysite.com')
    expect(fetch).not.toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
npx jest __tests__/lib/market/ __tests__/lib/telegram/
```

- [ ] **Step 3: Write `lib/market/coingecko.ts`**

```typescript
export interface CoinData {
  btcPrice: number
  ethPrice: number
  btcDominance: number
  totalMarketCap: number
}

export async function fetchCoinData(): Promise<CoinData> {
  const [priceRes, globalRes] = await Promise.all([
    fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd'),
    fetch('https://api.coingecko.com/api/v3/global'),
  ])
  if (!priceRes.ok || !globalRes.ok) throw new Error('CoinGecko API error')
  const price = await priceRes.json()
  const global = await globalRes.json()
  return {
    btcPrice: price.bitcoin.usd,
    ethPrice: price.ethereum.usd,
    btcDominance: global.data.market_cap_percentage.btc,
    totalMarketCap: global.data.total_market_cap.usd,
  }
}
```

- [ ] **Step 4: Write `lib/market/feargreed.ts`**

```typescript
export interface FearGreedData { value: number; label: string }

export async function fetchFearGreed(): Promise<FearGreedData> {
  const res = await fetch('https://api.alternative.me/fng/')
  if (!res.ok) throw new Error('Fear & Greed API error')
  const data = await res.json()
  return {
    value: parseInt(data.data[0].value, 10),
    label: data.data[0].value_classification,
  }
}
```

- [ ] **Step 5: Write `lib/telegram/notify.ts`**

```typescript
import { Article } from '@/lib/types'

export async function notifyEditor(article: Article, baseUrl: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) return

  const text = `📰 Bài mới cần review:\n\n*${article.title_vi}*\n\nNguồn: ${article.source_name}\n\n[Xem và publish](${baseUrl}/admin/articles/${article.id})`

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' }),
  })
}
```

- [ ] **Step 6: Run tests — expect PASS**

```bash
npx jest __tests__/lib/market/ __tests__/lib/telegram/
```

- [ ] **Step 7: Commit**

```bash
git add lib/market/ lib/telegram/ __tests__/lib/market/ __tests__/lib/telegram/
git commit -m "feat: market data (CoinGecko, Fear&Greed) and Telegram notifier"
```

---

### Task 8: Cron API Routes + GitHub Actions

**Files:**
- Create: `app/api/cron/crawl/route.ts`
- Create: `app/api/cron/market/route.ts`
- Create: `.github/workflows/cron.yml`

- [ ] **Step 1: Write `app/api/cron/crawl/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { crawlFeeds } from '@/lib/rss/crawler'
import { translateArticle } from '@/lib/translate/google'
import { notifyEditor } from '@/lib/telegram/notify'
import { createAdminClient } from '@/lib/supabase/admin'

export const maxDuration = 60

export async function GET(request: NextRequest) {
  if (request.headers.get('x-cron-secret') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const items = await crawlFeeds()
  let created = 0

  for (const item of items) {
    const { data: existing } = await supabase
      .from('articles').select('id').eq('source_url', item.link).single()
    if (existing) continue

    const translated = await translateArticle(item)

    const { data: article, error } = await supabase
      .from('articles')
      .insert({
        title_en: item.title, title_vi: translated.title_vi,
        content_en: item.content, content_vi: translated.content_vi,
        summary_vi: translated.summary_vi,
        source_url: item.link, source_name: item.sourceName,
        slug: translated.slug, thumbnail: item.thumbnail,
        status: 'pending', translated_at: new Date().toISOString(),
      })
      .select().single()

    if (!error && article) {
      await notifyEditor(article, process.env.NEXT_PUBLIC_SITE_URL ?? '')
      created++
    }
  }

  return NextResponse.json({ success: true, created })
}
```

- [ ] **Step 2: Write `app/api/cron/market/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { fetchCoinData } from '@/lib/market/coingecko'
import { fetchFearGreed } from '@/lib/market/feargreed'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  if (request.headers.get('x-cron-secret') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [coinData, fearGreed] = await Promise.all([fetchCoinData(), fetchFearGreed()])
  const supabase = createAdminClient()

  const { error } = await supabase.from('market_snapshots').insert({
    fear_greed: fearGreed.value, fear_greed_label: fearGreed.label,
    btc_price: coinData.btcPrice, eth_price: coinData.ethPrice,
    btc_dominance: coinData.btcDominance, total_market_cap: coinData.totalMarketCap,
    recorded_at: new Date().toISOString(),
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
```

- [ ] **Step 3: Write `.github/workflows/cron.yml`**

```yaml
name: Hourly Cron Jobs

on:
  schedule:
    - cron: '0 * * * *'
  workflow_dispatch:

jobs:
  crawl:
    runs-on: ubuntu-latest
    steps:
      - name: Crawl RSS and translate
        run: |
          curl -f -X GET \
            -H "x-cron-secret: ${{ secrets.CRON_SECRET }}" \
            "${{ secrets.SITE_URL }}/api/cron/crawl"

  market:
    runs-on: ubuntu-latest
    steps:
      - name: Snapshot market data
        run: |
          curl -f -X GET \
            -H "x-cron-secret: ${{ secrets.CRON_SECRET }}" \
            "${{ secrets.SITE_URL }}/api/cron/market"
```

- [ ] **Step 4: Add GitHub Actions secrets**

In GitHub repo → Settings → Secrets and variables → Actions, add:
- `CRON_SECRET` — same value as `.env.local`
- `SITE_URL` — your Vercel deployment URL (e.g. `https://yoursite.vercel.app`)

- [ ] **Step 5: Commit**

```bash
git add app/api/cron/ .github/
git commit -m "feat: cron API routes for crawl and market snapshot"
```

---

### Task 9: Admin Panel

**Files:**
- Create: `app/admin/layout.tsx`
- Create: `app/admin/page.tsx`
- Create: `app/admin/articles/page.tsx`
- Create: `app/admin/articles/[id]/page.tsx`
- Create: `app/admin/market/page.tsx`
- Create: `components/ArticleEditor.tsx`
- Create: `app/api/admin/articles/[id]/route.ts`

- [ ] **Step 1: Write `app/admin/layout.tsx`**

```tsx
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center gap-6">
        <span className="font-bold">Admin</span>
        <a href="/admin/articles" className="text-sm text-gray-600 hover:text-gray-900">Bài viết</a>
        <a href="/admin/market" className="text-sm text-gray-600 hover:text-gray-900">Market</a>
        <a href="/" className="text-sm text-gray-500 hover:text-gray-900 ml-auto">← Xem site</a>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  )
}
```

- [ ] **Step 2: Write `app/admin/page.tsx`**

```tsx
import { redirect } from 'next/navigation'
export default function AdminPage() { redirect('/admin/articles') }
```

- [ ] **Step 3: Write `app/admin/articles/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function AdminArticlesPage() {
  const supabase = await createClient()
  const { data: articles } = await supabase
    .from('articles')
    .select('id, title_vi, source_name, translated_at')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Chờ review ({articles?.length ?? 0})</h1>
      <div className="space-y-2">
        {articles?.map((a) => (
          <Link key={a.id} href={`/admin/articles/${a.id}`}
            className="block bg-white rounded border p-4 hover:border-blue-400 transition">
            <div className="font-medium">{a.title_vi}</div>
            <div className="text-sm text-gray-500 mt-1">
              {a.source_name} · {new Date(a.translated_at).toLocaleString('vi-VN')}
            </div>
          </Link>
        ))}
        {!articles?.length && <p className="text-gray-500">Không có bài nào chờ review.</p>}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Write `components/ArticleEditor.tsx`**

```tsx
'use client'

import { Article } from '@/lib/types'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ArticleEditor({ article }: { article: Article }) {
  const router = useRouter()
  const [titleVi, setTitleVi] = useState(article.title_vi)
  const [contentVi, setContentVi] = useState(article.content_vi)
  const [loading, setLoading] = useState(false)

  async function handleAction(status: 'published' | 'rejected') {
    setLoading(true)
    await fetch(`/api/admin/articles/${article.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, title_vi: titleVi, content_vi: contentVi }),
    })
    router.push('/admin/articles')
    router.refresh()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Review bài viết</h1>
        <a href="/admin/articles" className="text-sm text-gray-500">← Danh sách</a>
      </div>
      <div className="bg-white rounded border p-4 text-sm text-gray-500 space-y-1">
        <div>Nguồn: <a href={article.source_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{article.source_name}</a></div>
        <div>Dịch lúc: {new Date(article.translated_at).toLocaleString('vi-VN')}</div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Tiêu đề gốc (EN)</label>
          <div className="bg-gray-50 rounded border p-3 text-sm text-gray-600">{article.title_en}</div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Tiêu đề tiếng Việt</label>
          <input className="w-full rounded border p-3 text-sm" value={titleVi}
            onChange={e => setTitleVi(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Nội dung gốc (EN)</label>
          <div className="bg-gray-50 rounded border p-3 text-sm text-gray-600 h-96 overflow-y-auto whitespace-pre-wrap">{article.content_en}</div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Nội dung tiếng Việt</label>
          <textarea className="w-full rounded border p-3 text-sm h-96" value={contentVi}
            onChange={e => setContentVi(e.target.value)} />
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={() => handleAction('published')} disabled={loading}
          className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50">
          Publish
        </button>
        <button onClick={() => handleAction('rejected')} disabled={loading}
          className="px-6 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50">
          Reject
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Write `app/admin/articles/[id]/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ArticleEditor from '@/components/ArticleEditor'

export default async function ArticleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: article } = await supabase.from('articles').select('*').eq('id', id).single()
  if (!article) notFound()
  return <ArticleEditor article={article} />
}
```

- [ ] **Step 6: Write `app/api/admin/articles/[id]/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { status, title_vi, content_vi } = await request.json()

  const update: Record<string, unknown> = { status, title_vi, content_vi }
  if (status === 'published') update.published_at = new Date().toISOString()

  const { error } = await supabase.from('articles').update(update).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
```

- [ ] **Step 7: Write `app/admin/market/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import { MarketSnapshot } from '@/lib/types'

export default async function AdminMarketPage() {
  const supabase = await createClient()
  const { data: rows } = await supabase
    .from('market_snapshots')
    .select('*')
    .order('recorded_at', { ascending: false })
    .limit(48)

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Market Snapshots (48h)</h1>
      <div className="bg-white rounded border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Thời gian', 'F&G', 'Trạng thái', 'BTC', 'ETH'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows?.map((r: MarketSnapshot) => (
              <tr key={r.id}>
                <td className="px-4 py-2 text-gray-500">{new Date(r.recorded_at).toLocaleString('vi-VN')}</td>
                <td className="px-4 py-2 font-bold">{r.fear_greed}</td>
                <td className="px-4 py-2">{r.fear_greed_label}</td>
                <td className="px-4 py-2">${r.btc_price.toLocaleString()}</td>
                <td className="px-4 py-2">${r.eth_price.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 8: Commit**

```bash
git add app/admin/ components/ArticleEditor.tsx app/api/admin/
git commit -m "feat: admin panel with article review and publish workflow"
```

---

### Task 10: Public Pages + Root Layout

**Files:**
- Create/Modify: `app/layout.tsx`
- Create: `components/FearGreedWidget.tsx`
- Create: `components/PriceBanner.tsx`
- Create: `components/ArticleCard.tsx`
- Create: `app/page.tsx`
- Create: `app/tin-tuc/page.tsx`
- Create: `app/tin-tuc/[slug]/page.tsx`
- Create: `app/thi-truong/page.tsx`

- [ ] **Step 1: Write `app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin', 'vietnamese'] })

export const metadata: Metadata = {
  title: 'CryptoVN - Tin tức Crypto & Tài chính',
  description: 'Cập nhật tin tức crypto và tài chính thế giới bằng tiếng Việt',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <header className="bg-white border-b sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-6">
            <Link href="/" className="font-bold text-blue-600 text-lg">CryptoVN</Link>
            <nav className="flex gap-4">
              <Link href="/tin-tuc" className="text-sm text-gray-600 hover:text-gray-900">Tin tức</Link>
              <Link href="/thi-truong" className="text-sm text-gray-600 hover:text-gray-900">Thị trường</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t mt-16 py-8 text-center text-sm text-gray-400">
          © 2026 CryptoVN. Tổng hợp tin tức từ các nguồn uy tín quốc tế.
        </footer>
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Write `components/FearGreedWidget.tsx`**

```tsx
import { MarketSnapshot } from '@/lib/types'

function getColor(value: number) {
  if (value <= 25) return 'text-red-600'
  if (value <= 45) return 'text-orange-500'
  if (value <= 55) return 'text-yellow-500'
  if (value <= 75) return 'text-lime-500'
  return 'text-green-600'
}

export default function FearGreedWidget({ snapshot }: { snapshot: MarketSnapshot }) {
  return (
    <div className="bg-white rounded-xl border p-6 text-center">
      <h3 className="text-sm font-medium text-gray-500 mb-2">Fear & Greed Index</h3>
      <div className={`text-6xl font-bold ${getColor(snapshot.fear_greed)}`}>{snapshot.fear_greed}</div>
      <div className="text-lg font-medium text-gray-700 mt-1">{snapshot.fear_greed_label}</div>
      <div className="text-xs text-gray-400 mt-2">
        Cập nhật: {new Date(snapshot.recorded_at).toLocaleString('vi-VN')}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Write `components/PriceBanner.tsx`**

```tsx
import { MarketSnapshot } from '@/lib/types'

const usd = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)

export default function PriceBanner({ snapshot }: { snapshot: MarketSnapshot }) {
  const items = [
    { label: 'BTC', value: usd(snapshot.btc_price) },
    { label: 'ETH', value: usd(snapshot.eth_price) },
    { label: 'BTC Dominance', value: `${snapshot.btc_dominance.toFixed(1)}%` },
    { label: 'Market Cap', value: `$${(snapshot.total_market_cap / 1e12).toFixed(2)}T` },
  ]
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map(i => (
        <div key={i.label} className="bg-white rounded-xl border p-4">
          <div className="text-xs text-gray-500">{i.label}</div>
          <div className="text-xl font-bold mt-1">{i.value}</div>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Write `components/ArticleCard.tsx`**

```tsx
import { Article } from '@/lib/types'
import Link from 'next/link'
import Image from 'next/image'

export default function ArticleCard({ article }: { article: Article }) {
  return (
    <Link href={`/tin-tuc/${article.slug}`}
      className="flex gap-4 bg-white rounded-xl border p-4 hover:border-blue-400 transition">
      {article.thumbnail && (
        <div className="flex-shrink-0 relative w-24 h-16 rounded overflow-hidden">
          <Image src={article.thumbnail} alt={article.title_vi} fill className="object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold line-clamp-2">{article.title_vi}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{article.summary_vi}</p>
        <div className="text-xs text-gray-400 mt-2">
          {article.source_name} · {new Date(article.published_at!).toLocaleDateString('vi-VN')}
        </div>
      </div>
    </Link>
  )
}
```

- [ ] **Step 5: Write `app/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import FearGreedWidget from '@/components/FearGreedWidget'
import PriceBanner from '@/components/PriceBanner'
import ArticleCard from '@/components/ArticleCard'
import { Article, MarketSnapshot } from '@/lib/types'

export const revalidate = 300

export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: articles }, { data: snapshots }] = await Promise.all([
    supabase.from('articles').select('*').eq('status', 'published')
      .order('published_at', { ascending: false }).limit(10),
    supabase.from('market_snapshots').select('*')
      .order('recorded_at', { ascending: false }).limit(1),
  ])

  const snapshot = snapshots?.[0] as MarketSnapshot | undefined

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold">Tin tức Crypto & Tài chính</h1>
      {snapshot && (
        <div className="space-y-4">
          <PriceBanner snapshot={snapshot} />
          <FearGreedWidget snapshot={snapshot} />
        </div>
      )}
      <section>
        <h2 className="text-lg font-semibold mb-4">Tin tức mới nhất</h2>
        <div className="space-y-3">
          {articles?.map((a: Article) => <ArticleCard key={a.id} article={a} />)}
        </div>
        <a href="/tin-tuc" className="block text-center mt-6 text-blue-600 hover:underline text-sm">
          Xem tất cả tin tức →
        </a>
      </section>
    </main>
  )
}
```

- [ ] **Step 6: Write `app/tin-tuc/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import ArticleCard from '@/components/ArticleCard'
import { Article } from '@/lib/types'

export const revalidate = 300
const PAGE_SIZE = 20

export default async function NewsListPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams
  const page = parseInt(pageParam ?? '1', 10)
  const from = (page - 1) * PAGE_SIZE

  const supabase = await createClient()
  const { data: articles, count } = await supabase
    .from('articles').select('*', { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(from, from + PAGE_SIZE - 1)

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Tất cả tin tức</h1>
      <div className="space-y-3">
        {articles?.map((a: Article) => <ArticleCard key={a.id} article={a} />)}
      </div>
      {totalPages > 1 && (
        <div className="flex gap-2 mt-8 justify-center items-center">
          {page > 1 && <a href={`/tin-tuc?page=${page - 1}`} className="px-4 py-2 bg-white border rounded hover:border-blue-400">← Trước</a>}
          <span className="text-sm text-gray-500">Trang {page}/{totalPages}</span>
          {page < totalPages && <a href={`/tin-tuc?page=${page + 1}`} className="px-4 py-2 bg-white border rounded hover:border-blue-400">Sau →</a>}
        </div>
      )}
    </main>
  )
}
```

- [ ] **Step 7: Write `app/tin-tuc/[slug]/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('articles')
    .select('title_vi, summary_vi').eq('slug', slug).single()
  if (!data) return {}
  return { title: data.title_vi, description: data.summary_vi }
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: article } = await supabase
    .from('articles').select('*')
    .eq('slug', slug).eq('status', 'published').single()
  if (!article) notFound()

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-sm text-gray-500 mb-4">
        {article.source_name} · {new Date(article.published_at).toLocaleDateString('vi-VN')}
      </div>
      <h1 className="text-3xl font-bold mb-4">{article.title_vi}</h1>
      {article.thumbnail && (
        <div className="relative w-full h-64 rounded-xl overflow-hidden mb-6">
          <Image src={article.thumbnail} alt={article.title_vi} fill className="object-cover" />
        </div>
      )}
      <div className="prose prose-gray max-w-none">
        {article.content_vi.split('\n').filter(Boolean).map((p: string, i: number) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <div className="mt-8 pt-4 border-t">
        <a href={article.source_url} target="_blank" rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline">
          Xem bài gốc tiếng Anh →
        </a>
      </div>
    </main>
  )
}
```

- [ ] **Step 8: Write `app/thi-truong/page.tsx`**

```tsx
import { createClient } from '@/lib/supabase/server'
import FearGreedWidget from '@/components/FearGreedWidget'
import PriceBanner from '@/components/PriceBanner'
import { MarketSnapshot } from '@/lib/types'

export const revalidate = 900

const EMOJI: Record<string, string> = {
  'Extreme Fear': '😱', 'Fear': '😰', 'Neutral': '😐', 'Greed': '😏', 'Extreme Greed': '🤑',
}

export default async function MarketPage() {
  const supabase = await createClient()
  const [{ data: latest }, { data: history }] = await Promise.all([
    supabase.from('market_snapshots').select('*').order('recorded_at', { ascending: false }).limit(1),
    supabase.from('market_snapshots')
      .select('id, fear_greed, fear_greed_label, btc_price, recorded_at')
      .order('recorded_at', { ascending: false }).limit(30),
  ])

  const snapshot = latest?.[0] as MarketSnapshot | undefined

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold">Thị trường Crypto</h1>
      {snapshot && (
        <div className="space-y-4">
          <PriceBanner snapshot={snapshot} />
          <FearGreedWidget snapshot={snapshot} />
        </div>
      )}
      <section>
        <h2 className="text-lg font-semibold mb-4">Lịch sử Fear & Greed (30 mốc gần nhất)</h2>
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Thời gian', 'Chỉ số', 'Trạng thái', 'Giá BTC'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {history?.map((r: Partial<MarketSnapshot>) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{new Date(r.recorded_at!).toLocaleString('vi-VN')}</td>
                  <td className="px-4 py-3 font-bold">{r.fear_greed}</td>
                  <td className="px-4 py-3">{EMOJI[r.fear_greed_label!]} {r.fear_greed_label}</td>
                  <td className="px-4 py-3">${r.btc_price?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 9: Run full test suite**

```bash
npx jest
```

Expected: All tests pass.

- [ ] **Step 10: Start dev server and verify**

```bash
npm run dev
```

Check:
- `http://localhost:3000` — homepage loads (empty state OK if no data yet)
- `http://localhost:3000/tin-tuc` — news list renders
- `http://localhost:3000/thi-truong` — market page renders
- `http://localhost:3000/login` — login form renders
- `http://localhost:3000/admin` — redirects to `/login`

- [ ] **Step 11: Commit**

```bash
git add app/ components/
git commit -m "feat: public pages (homepage, news, market) and root layout"
```

---

### Task 11: Deploy to Vercel

- [ ] **Step 1: Push to GitHub**

```bash
git remote add origin https://github.com/YOUR_USERNAME/finance-crypto-vn.git
git push -u origin main
```

- [ ] **Step 2: Deploy on Vercel**

Go to https://vercel.com/new → Import your GitHub repo → Framework: Next.js.

- [ ] **Step 3: Add environment variables in Vercel**

In Vercel Dashboard → Settings → Environment Variables, add all variables from `.env.example` with production values.

- [ ] **Step 4: Update GitHub Actions secrets**

Set `SITE_URL` to your production Vercel URL (e.g. `https://finance-crypto-vn.vercel.app`).

- [ ] **Step 5: Test cron endpoints manually**

```bash
# Test crawl (replace URL and secret)
curl -X GET \
  -H "x-cron-secret: YOUR_CRON_SECRET" \
  https://your-site.vercel.app/api/cron/crawl

# Test market snapshot
curl -X GET \
  -H "x-cron-secret: YOUR_CRON_SECRET" \
  https://your-site.vercel.app/api/cron/market
```

Expected response: `{"success":true,"created":N}` and `{"success":true}`

- [ ] **Step 6: Test admin login**

Go to `https://your-site.vercel.app/login` → enter admin email → check inbox → click magic link → verify redirect to `/admin/articles`.

- [ ] **Step 7: Trigger GitHub Actions manually**

GitHub → Actions → "Hourly Cron Jobs" → Run workflow → verify both jobs succeed.

- [ ] **Step 8: Final commit**

```bash
git add .
git commit -m "chore: deployment configuration complete"
git push
```

---

## Self-Review

**Spec coverage:**
- ✅ RSS crawl (CoinDesk, CoinTelegraph, Decrypt) — Task 5, 8
- ✅ AI translation with Google Translate — Task 6, 8
- ✅ Editor review queue — Task 9
- ✅ Telegram notification — Task 7, 8
- ✅ Fear & Greed Index + market data — Task 7, 8, 10
- ✅ Admin panel: list, review, publish, reject — Task 9
- ✅ Public pages: /, /tin-tuc, /tin-tuc/[slug], /thi-truong — Task 10
- ✅ Hourly GitHub Actions cron — Task 8
- ✅ Auth middleware protecting /admin — Task 3
- ✅ $0/month stack (Vercel + Supabase + GitHub Actions free tiers) — Task 11

**Type consistency:**
- `Article`, `MarketSnapshot`, `RSSItem` defined in Task 1 — used consistently in Tasks 5–10
- `crawlFeeds()` returns `RSSItem[]` — consumed in Task 8 crawl route
- `translateArticle(item: RSSItem)` — called with correct type in Task 8
- `notifyEditor(article: Article, baseUrl: string)` — called correctly in Task 8
- `createAdminClient()` — used in Tasks 8 cron routes only
- `createClient()` (server) — used in Tasks 9, 10 server components
- `createClient()` (browser) — used in Task 3 login page and Task 9 ArticleEditor
