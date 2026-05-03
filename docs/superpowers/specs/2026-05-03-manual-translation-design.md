# Manual Translation — Design

**Date:** 2026-05-03
**Status:** Approved (sections 1–6)
**Replaces:** Auto-translation flow via Google Cloud Translation API.

## Goal

Remove the dependency on Google Cloud Translation. Articles are crawled in English only and translated by a human admin in `/admin/articles/[id]` before being published.

## Motivation

- Quality: machine output (Google) reads stiff and often misleads on crypto/finance jargon. A human pass produces VN copy that's worth reading.
- Cost / quota: free tier (~1.2k articles/month) is a ceiling; manual flow has none.
- Control: admin chooses what to publish before any reader sees it. No more "auto-translated noise" on the homepage.

## Non-goals

- LLM-based draft assistance is **not** in scope for this change. The design leaves room to add it later as an admin-triggered button, but no LLM/translation provider is integrated now.
- No bulk re-translation tool. The 30 existing rows get wiped (see §1) — admin re-translates whichever they want to publish.

## §1 Schema & data

### Migration `supabase/migrations/003_manual_translation.sql`

```sql
alter table articles alter column title_vi      drop not null;
alter table articles alter column content_vi    drop not null;
alter table articles alter column summary_vi    drop not null;
alter table articles alter column slug          drop not null;
alter table articles alter column translated_at drop not null;

update articles set
  title_vi      = null,
  content_vi    = null,
  summary_vi    = null,
  slug          = null,
  translated_at = null,
  status        = 'pending',
  published_at  = null;
```

The `slug` UNIQUE constraint stays — Postgres allows multiple NULLs on a UNIQUE column, so pending rows coexist.

### Type changes (`lib/types.ts`)

```ts
export interface Article {
  // ...
  title_vi: string | null
  content_vi: string | null
  summary_vi: string | null
  slug: string | null
  translated_at: string | null
  // ...
}
```

Public-facing pages (homepage, `/tin-tuc`, `/tin-tuc/[slug]`) only render rows with `status = 'published'`. The publish flow guarantees the four VN fields and `slug` are non-null at publish time, so renderers can `??`-default with confidence.

## §2 Crawl flow

`app/api/cron/crawl/route.ts`:

- Drop the `translateArticleMeta(item)` call entirely.
- Insert with `title_vi`, `content_vi`, `summary_vi`, `slug`, `translated_at` all `null`.
- Telegram message changes from "📰 Bài mới cần review" → "📰 Bài mới cần dịch" so admin understands the work needed.
- Stats summary in the JSON log loses `translateFailed` (no auto-translate happens). `dupSkipped` and `created` stay.

`crawlFeeds()` in `lib/rss/crawler.ts` is unchanged — it already returns `{ items, stats }` from Tier 1.

## §3 Admin UI (`components/ArticleEditor.tsx`)

Layout (replacing the current 2-row side-by-side):

```
┌──────────────────────┬──────────────────────┐
│ Tiêu đề gốc (EN)     │ Tiêu đề VN  [input]  │
├──────────────────────┼──────────────────────┤
│ Nội dung gốc (EN)    │ Nội dung VN          │
│  scroll, h-96        │  textarea, h-96      │
├──────────────────────┴──────────────────────┤
│ Tóm tắt VN  textarea full-width h-24        │
│ helper: "2–3 câu, dùng cho list/SEO"        │
└─────────────────────────────────────────────┘
[Lưu nháp]  [Publish]  [Reject]
```

State (client component): `titleVi`, `contentVi`, `summaryVi`, each initialised from `article.* ?? ''`.

Buttons:

- **Lưu nháp** — `PATCH` body `{ title_vi, content_vi, summary_vi }`. Status stays `pending`. Slug stays `null`.
- **Publish** — frontend validates that all three fields are non-empty after `trim()`. If any is empty, show inline error and do not call the API. Server re-validates.
- **Reject** — `PATCH { status: 'rejected' }`. No VN fields needed.

Drop the "Dịch lúc:" timestamp (now nullable). Replace with `created_at` labelled "Crawl lúc:".

## §4 Backend route `PATCH /api/admin/articles/[id]`

Accepted body:

```ts
{
  status?: 'published' | 'rejected',
  title_vi?: string,
  content_vi?: string,
  summary_vi?: string,
}
```

Three branches:

1. **No `status` (save draft):** update whichever VN fields are present. Empty strings allowed.
2. **`status = 'published'`:**
   - Read current row + body, merge VN fields.
   - Validate `title_vi`, `content_vi`, `summary_vi` are all non-empty after trim. If not → `400 { error: 'missing_fields', fields: [...] }`.
   - Generate `slug = slugify(title_vi)` then run it through `uniqueSlug()` (see §6) to resolve collisions: append `-2`, `-3`, … up to 10 attempts; throw on overflow.
   - Update VN fields, `slug`, `status = 'published'`, `published_at = now()`.
3. **`status = 'rejected'`:** update status only.

`translated_at` is set to `now()` on publish (so the field captures "when a human finished translating it").

## §5 Cleanup

Delete:

- `lib/translate/google.ts`
- `__tests__/lib/translate/google.test.ts`
- `scripts/bulk-publish.ts` (depends on `translateBody`; the wiped DB has nothing to bulk-publish anyway).

Edit:

- `app/admin/articles/[id]/page.tsx` — drop the `if (!content_vi?.trim()) await translateBody(...)` block.
- `.env.example` — remove `GOOGLE_TRANSLATE_API_KEY`.
- `docs/SESSION.md` — note Google setup is no longer required; remove related deploy steps.
- `README.md` (if mentions Google Translate) — same.
- `package.json` — drop unused deps if any (likely none, since `lib/translate/google.ts` only used `fetch`).

## §6 Tests

Delete: `__tests__/lib/translate/google.test.ts`.

Add `lib/utils/uniqueSlug.ts`:

```ts
export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string>
```

- Returns `base` if not taken.
- Otherwise tries `base-2`, `base-3`, … up to `base-10`.
- Throws `Error('slug collision overflow')` if all 10 are taken.

Add `__tests__/lib/utils/uniqueSlug.test.ts` — 4 cases:

- no collision → returns base
- base collides → returns `base-2`
- base + `base-2` collide → returns `base-3`
- 10 collisions → throws

`__tests__/lib/rss/crawler.test.ts` is untouched (no translation involvement).

Final test count: was 23, −4 (google) +4 (uniqueSlug) = 23.

## Order of execution

1. Migration `003_manual_translation.sql` (apply locally first, then prod after deploy).
2. Type changes in `lib/types.ts`.
3. `lib/utils/uniqueSlug.ts` + test.
4. `crawler/route.ts` cleanup.
5. `ArticleEditor.tsx` redesign + add summary field.
6. `app/admin/articles/[id]/page.tsx` cleanup.
7. `app/api/admin/articles/[id]/route.ts` (or wherever PATCH lives) — validation + slug logic.
8. Delete `lib/translate/`, `scripts/bulk-publish.ts`, related tests.
9. `.env.example`, `docs/SESSION.md` notes.
10. Run `jest` + `tsc --noEmit`. Smoke test admin flow against a local Supabase.

## Risks / open questions

- **Public pages render assumptions.** `/tin-tuc` and `/` only show `published` rows so VN fields will be non-null in practice. If anything queries pending rows for public render, it'll break. Audit during implementation.
- **Existing bookmarks / SEO.** Wiping all 30 rows resets slugs. Acceptable now (no real readers), would not be acceptable once the site has traffic.
- **Admin race.** Two admins publishing different rows with the same `slugify(title_vi)` simultaneously — `uniqueSlug` checks then writes, so a collision could slip through. Acceptable for single-admin use; if multi-admin, switch to a DB-side `INSERT … ON CONFLICT` retry.
