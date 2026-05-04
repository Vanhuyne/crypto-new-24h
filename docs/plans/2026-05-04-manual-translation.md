# Manual Translation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove Google Translate from the crawl/review flow and make admins manually write Vietnamese title, body, and summary before publish.

**Architecture:** Crawlers store English-only pending articles with nullable Vietnamese fields. The admin editor saves drafts freely, while publish performs server-side validation, generates a unique slug, and marks `translated_at` as the human translation completion time. Public pages continue to read only `published` articles, whose Vietnamese fields are guaranteed by the publish route.

**Tech Stack:** Next.js 16 App Router, TypeScript, Supabase Postgres, Jest + ts-jest, Tailwind CSS v4

---

## File Map

```
/Users/vanhuy/cryptovn/
├── supabase/migrations/
│   └── 003_manual_translation.sql          # Make VN fields nullable and wipe existing translations
├── lib/
│   ├── types.ts                            # Article nullable VN fields
│   └── utils/
│       └── uniqueSlug.ts                   # Resolve slug collisions with -2 through -10
├── __tests__/lib/utils/
│   └── uniqueSlug.test.ts                  # Unit tests for collision behavior
├── app/
│   ├── api/cron/crawl/route.ts             # Insert English-only pending rows, no translate call
│   ├── api/admin/articles/[id]/route.ts    # Draft/publish/reject branches and validation
│   └── admin/articles/
│       ├── page.tsx                        # Pending list tolerates nullable title/translated_at
│       └── [id]/page.tsx                   # Remove lazy body translation
├── components/
│   └── ArticleEditor.tsx                   # Manual translation editor with title/content/summary
├── lib/translate/google.ts                 # Delete
├── __tests__/lib/translate/google.test.ts  # Delete
├── scripts/bulk-publish.ts                 # Delete
├── .env.example                            # Remove GOOGLE_TRANSLATE_API_KEY
└── docs/SESSION.md                         # Update current status and deploy notes
```

---

### Task 1: Schema and Types

**Files:**
- Create: `supabase/migrations/003_manual_translation.sql`
- Modify: `lib/types.ts`

- [ ] **Step 1: Write migration**

Create `supabase/migrations/003_manual_translation.sql`:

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

- [ ] **Step 2: Update shared Article type**

Replace the `Article` interface in `lib/types.ts` with:

```ts
export interface Article {
  id: string
  title_en: string
  title_vi: string | null
  content_en: string
  content_vi: string | null
  summary_vi: string | null
  source_url: string
  source_name: string
  slug: string | null
  thumbnail: string | null
  status: ArticleStatus
  translated_at: string | null
  published_at: string | null
  created_at: string
}
```

- [ ] **Step 3: Run type check**

Run:

```bash
npx tsc --noEmit
```

Expected: Some downstream nullable-field errors may appear in UI/API files. Do not fix unrelated lint issues in this task.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/003_manual_translation.sql lib/types.ts
git commit -m "feat: allow manual article translations"
```

---

### Task 2: Unique Slug Utility

**Files:**
- Create: `lib/utils/uniqueSlug.ts`
- Create: `__tests__/lib/utils/uniqueSlug.test.ts`

- [ ] **Step 1: Write failing tests**

Create `__tests__/lib/utils/uniqueSlug.test.ts`:

```ts
import { uniqueSlug } from '@/lib/utils/uniqueSlug'

describe('uniqueSlug', () => {
  it('returns base when it is not taken', async () => {
    const exists = jest.fn(async () => false)

    await expect(uniqueSlug('bitcoin-tang-manh', exists)).resolves.toBe('bitcoin-tang-manh')
    expect(exists).toHaveBeenCalledWith('bitcoin-tang-manh')
  })

  it('returns base-2 when base collides', async () => {
    const taken = new Set(['bitcoin-tang-manh'])
    const exists = jest.fn(async (slug: string) => taken.has(slug))

    await expect(uniqueSlug('bitcoin-tang-manh', exists)).resolves.toBe('bitcoin-tang-manh-2')
  })

  it('returns base-3 when base and base-2 collide', async () => {
    const taken = new Set(['bitcoin-tang-manh', 'bitcoin-tang-manh-2'])
    const exists = jest.fn(async (slug: string) => taken.has(slug))

    await expect(uniqueSlug('bitcoin-tang-manh', exists)).resolves.toBe('bitcoin-tang-manh-3')
  })

  it('throws after base through base-10 all collide', async () => {
    const taken = new Set([
      'bitcoin-tang-manh',
      'bitcoin-tang-manh-2',
      'bitcoin-tang-manh-3',
      'bitcoin-tang-manh-4',
      'bitcoin-tang-manh-5',
      'bitcoin-tang-manh-6',
      'bitcoin-tang-manh-7',
      'bitcoin-tang-manh-8',
      'bitcoin-tang-manh-9',
      'bitcoin-tang-manh-10',
    ])
    const exists = jest.fn(async (slug: string) => taken.has(slug))

    await expect(uniqueSlug('bitcoin-tang-manh', exists)).rejects.toThrow('slug collision overflow')
  })
})
```

- [ ] **Step 2: Verify tests fail before implementation**

Run:

```bash
npx jest __tests__/lib/utils/uniqueSlug.test.ts --runInBand
```

Expected: FAIL because `@/lib/utils/uniqueSlug` does not exist.

- [ ] **Step 3: Implement utility**

Create `lib/utils/uniqueSlug.ts`:

```ts
export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  if (!(await exists(base))) return base

  for (let suffix = 2; suffix <= 10; suffix++) {
    const candidate = `${base}-${suffix}`
    if (!(await exists(candidate))) return candidate
  }

  throw new Error('slug collision overflow')
}
```

- [ ] **Step 4: Verify tests pass**

Run:

```bash
npx jest __tests__/lib/utils/uniqueSlug.test.ts --runInBand
```

Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add lib/utils/uniqueSlug.ts __tests__/lib/utils/uniqueSlug.test.ts
git commit -m "feat: add unique slug helper"
```

---

### Task 3: English-Only Crawl Route

**Files:**
- Modify: `app/api/cron/crawl/route.ts`
- Modify: `lib/telegram/notify.ts`

- [ ] **Step 1: Inspect current Telegram message helper**

Run:

```bash
sed -n '1,220p' lib/telegram/notify.ts
```

Expected: Find the function used by the crawl route, currently `notifyEditor(article, siteUrl)`.

- [ ] **Step 2: Change editor notification copy**

In `lib/telegram/notify.ts`, change the article notification title from:

```ts
'📰 Bài mới cần review'
```

to:

```ts
'📰 Bài mới cần dịch'
```

If the file builds the text with a template literal, only change the visible Vietnamese phrase and keep the URL behavior unchanged.

- [ ] **Step 3: Remove translation from crawl route**

Update `app/api/cron/crawl/route.ts` to remove:

```ts
import { translateArticleMeta } from '@/lib/translate/google'
```

Remove the `translateFailed` counter and the try/catch that calls `translateArticleMeta(item)`.

Use this insert payload:

```ts
{
  title_en: item.title,
  title_vi: null,
  content_en: item.content,
  content_vi: null,
  summary_vi: null,
  source_url: item.link,
  source_name: item.sourceName,
  slug: null,
  thumbnail: item.thumbnail,
  status: 'pending',
  translated_at: null,
}
```

Use this summary object:

```ts
const summary = {
  ...stats,
  dupSkipped,
  created,
}
```

Use this alert failure ratio:

```ts
const failureRatio = stats.itemsConsidered > 0
  ? stats.extractFailed / stats.itemsConsidered
  : 0
```

Use this alert line:

```ts
`Items: ${stats.itemsConsidered}, extractFailed: ${stats.extractFailed}`
```

- [ ] **Step 4: Run targeted type check**

Run:

```bash
npx tsc --noEmit
```

Expected: No crawl-route errors. Other nullable UI/API errors are handled in later tasks if they remain.

- [ ] **Step 5: Commit**

```bash
git add app/api/cron/crawl/route.ts lib/telegram/notify.ts
git commit -m "feat: crawl articles without auto translation"
```

---

### Task 4: Manual Translation Admin Editor

**Files:**
- Modify: `components/ArticleEditor.tsx`
- Modify: `app/admin/articles/[id]/page.tsx`
- Modify: `app/admin/articles/page.tsx`

- [ ] **Step 1: Remove lazy translation from detail page**

In `app/admin/articles/[id]/page.tsx`, remove these imports:

```ts
import { createAdminClient } from '@/lib/supabase/admin'
import { translateBody } from '@/lib/translate/google'
```

Remove the block that checks `!article.content_vi?.trim()` and calls `translateBody(article.content_en)`.

The final page should fetch the article and return:

```tsx
return <ArticleEditor article={article} />
```

- [ ] **Step 2: Make pending list nullable-safe**

In `app/admin/articles/page.tsx`, display a fallback title:

```tsx
<div className="font-medium">{a.title_vi || a.title_en}</div>
```

Replace the translated timestamp line with crawl time by selecting `created_at`:

```ts
.select('id, title_en, title_vi, source_name, created_at')
```

and rendering:

```tsx
{a.source_name} · crawl lúc {new Date(a.created_at).toLocaleString('vi-VN')}
```

- [ ] **Step 3: Replace editor state and actions**

In `components/ArticleEditor.tsx`, initialize nullable-safe state:

```ts
const [titleVi, setTitleVi] = useState(article.title_vi ?? '')
const [contentVi, setContentVi] = useState(article.content_vi ?? '')
const [summaryVi, setSummaryVi] = useState(article.summary_vi ?? '')
const [error, setError] = useState('')
```

Add a save draft handler:

```ts
async function handleSaveDraft() {
  setLoading(true)
  setError('')
  const res = await fetch(`/api/admin/articles/${article.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title_vi: titleVi, content_vi: contentVi, summary_vi: summaryVi }),
  })
  setLoading(false)
  if (!res.ok) {
    setError('Không lưu được bản nháp.')
    return
  }
  router.refresh()
}
```

Update publish/reject logic so publish validates client-side:

```ts
async function handleAction(status: 'published' | 'rejected') {
  setError('')
  if (status === 'published') {
    const missing = [
      !titleVi.trim() ? 'tiêu đề VN' : '',
      !contentVi.trim() ? 'nội dung VN' : '',
      !summaryVi.trim() ? 'tóm tắt VN' : '',
    ].filter(Boolean)
    if (missing.length) {
      setError(`Thiếu ${missing.join(', ')}.`)
      return
    }
  }

  setLoading(true)
  const body = status === 'published'
    ? { status, title_vi: titleVi, content_vi: contentVi, summary_vi: summaryVi }
    : { status }

  const res = await fetch(`/api/admin/articles/${article.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  setLoading(false)

  if (!res.ok) {
    setError('Không cập nhật được bài viết.')
    return
  }

  router.push('/admin/articles')
  router.refresh()
}
```

- [ ] **Step 4: Update editor layout**

Keep the current two-column title/body layout, add the summary textarea below it, and replace "Dịch lúc" with:

```tsx
<div>Crawl lúc: {new Date(article.created_at).toLocaleString('vi-VN')}</div>
```

Add the summary control:

```tsx
<div className="space-y-1">
  <label className="text-sm font-medium text-gray-700">Tóm tắt tiếng Việt</label>
  <textarea
    className="w-full rounded border p-3 text-sm h-24"
    value={summaryVi}
    onChange={e => setSummaryVi(e.target.value)}
  />
  <p className="text-xs text-gray-500">2-3 câu, dùng cho list/SEO.</p>
</div>
```

Add draft button before Publish:

```tsx
<button onClick={handleSaveDraft} disabled={loading}
  className="px-6 py-2 bg-white border text-gray-700 rounded hover:bg-gray-50 disabled:opacity-50">
  Lưu nháp
</button>
```

Render inline error above buttons:

```tsx
{error && <div className="text-sm text-red-600">{error}</div>}
```

- [ ] **Step 5: Run type check**

Run:

```bash
npx tsc --noEmit
```

Expected: No nullable errors from the admin pages/editor.

- [ ] **Step 6: Commit**

```bash
git add components/ArticleEditor.tsx app/admin/articles/page.tsx 'app/admin/articles/[id]/page.tsx'
git commit -m "feat: add manual translation editor"
```

---

### Task 5: Publish API Validation and Slug Generation

**Files:**
- Modify: `app/api/admin/articles/[id]/route.ts`

- [ ] **Step 1: Import helpers**

Add imports:

```ts
import { slugify } from '@/lib/utils/slugify'
import { uniqueSlug } from '@/lib/utils/uniqueSlug'
import { ArticleStatus } from '@/lib/types'
```

- [ ] **Step 2: Replace PATCH body handling**

Use this typed body near the top of the file:

```ts
type PatchBody = {
  status?: ArticleStatus
  title_vi?: string
  content_vi?: string
  summary_vi?: string
}

const VN_FIELDS = ['title_vi', 'content_vi', 'summary_vi'] as const
```

Inside `PATCH`, parse:

```ts
const body = await request.json() as PatchBody
const { status } = body
```

- [ ] **Step 3: Implement draft branch**

Before the publish/reject branches, handle draft saves:

```ts
if (!status) {
  const update: Record<string, unknown> = {}
  for (const field of VN_FIELDS) {
    if (field in body) update[field] = body[field]
  }

  const { error } = await supabase.from('articles').update(update).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
```

- [ ] **Step 4: Implement reject branch**

```ts
if (status === 'rejected') {
  const { error } = await supabase.from('articles').update({ status }).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
```

- [ ] **Step 5: Implement publish branch**

Read the current row, merge body fields, validate non-empty strings, generate slug, and update:

```ts
if (status === 'published') {
  const { data: article, error: readError } = await supabase
    .from('articles')
    .select('id, title_vi, content_vi, summary_vi')
    .eq('id', id)
    .single()

  if (readError || !article) {
    return NextResponse.json({ error: readError?.message ?? 'Not found' }, { status: readError ? 500 : 404 })
  }

  const merged = {
    title_vi: body.title_vi ?? article.title_vi ?? '',
    content_vi: body.content_vi ?? article.content_vi ?? '',
    summary_vi: body.summary_vi ?? article.summary_vi ?? '',
  }

  const missing = VN_FIELDS.filter((field) => !merged[field].trim())
  if (missing.length) {
    return NextResponse.json({ error: 'missing_fields', fields: missing }, { status: 400 })
  }

  const baseSlug = slugify(merged.title_vi)
  if (!baseSlug) {
    return NextResponse.json({ error: 'missing_fields', fields: ['title_vi'] }, { status: 400 })
  }

  const slug = await uniqueSlug(baseSlug, async (candidate) => {
    const { data } = await supabase
      .from('articles')
      .select('id')
      .eq('slug', candidate)
      .neq('id', id)
      .maybeSingle()
    return Boolean(data)
  })

  const now = new Date().toISOString()
  const { error } = await supabase.from('articles').update({
    ...merged,
    slug,
    status,
    translated_at: now,
    published_at: now,
  }).eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
```

- [ ] **Step 6: Reject invalid statuses**

End the function with:

```ts
return NextResponse.json({ error: 'invalid_status' }, { status: 400 })
```

- [ ] **Step 7: Run type check**

Run:

```bash
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add 'app/api/admin/articles/[id]/route.ts'
git commit -m "feat: validate manual publish flow"
```

---

### Task 6: Remove Google Translation Artifacts

**Files:**
- Delete: `lib/translate/google.ts`
- Delete: `__tests__/lib/translate/google.test.ts`
- Delete: `scripts/bulk-publish.ts`
- Modify: `.env.example`

- [ ] **Step 1: Confirm no production imports remain**

Run:

```bash
rg "translate|GOOGLE_TRANSLATE|google" app components lib scripts __tests__ .env.example
```

Expected: Matches only in files scheduled for deletion or `.env.example`.

- [ ] **Step 2: Delete unused files**

Run:

```bash
rm lib/translate/google.ts __tests__/lib/translate/google.test.ts scripts/bulk-publish.ts
```

If `lib/translate/` becomes empty, remove the directory:

```bash
rmdir lib/translate __tests__/lib/translate
```

- [ ] **Step 3: Remove Google env var**

In `.env.example`, delete this line:

```dotenv
GOOGLE_TRANSLATE_API_KEY=
```

- [ ] **Step 4: Verify imports**

Run:

```bash
rg "lib/translate|GOOGLE_TRANSLATE|translateArticleMeta|translateBody" .
```

Expected: No code imports remain. Mentions in historical docs are handled in Task 7.

- [ ] **Step 5: Commit**

```bash
git add -A lib/translate __tests__/lib/translate scripts/bulk-publish.ts .env.example
git commit -m "chore: remove google translation flow"
```

---

### Task 7: Documentation Updates

**Files:**
- Modify: `docs/SESSION.md`
- Modify if present: `README.md`

- [ ] **Step 1: Update session tracker task table**

In `docs/SESSION.md`, replace the manual translation pending section with a completed section:

```md
## Manual Translation Refactor — DONE

- Google Translate API removed from crawl/admin flow.
- Crawler now creates English-only pending articles.
- Admin manually fills `title_vi`, `content_vi`, and `summary_vi`.
- Publish validates required VN fields, generates unique slug, and sets `translated_at`.
- Existing VN fields are wiped by `supabase/migrations/003_manual_translation.sql`.
```

- [ ] **Step 2: Remove Google setup from deploy notes**

In `docs/SESSION.md`, remove the Google Cloud setup step and remove `GOOGLE_TRANSLATE_API_KEY` from the `.env.local` example block.

- [ ] **Step 3: Update README if it exists**

Run:

```bash
test -f README.md && rg "Google|Translate|GOOGLE_TRANSLATE" README.md || true
```

If there are matches, edit README so deploy/setup no longer instructs users to configure Google Cloud Translation.

- [ ] **Step 4: Commit**

```bash
git add docs/SESSION.md README.md
git commit -m "docs: document manual translation flow"
```

If `README.md` does not exist, run:

```bash
git add docs/SESSION.md
git commit -m "docs: document manual translation flow"
```

---

### Task 8: Verification and Smoke Test

**Files:**
- Modify if needed: `package.json`

- [ ] **Step 1: Add missing test script**

Current `package.json` has Jest installed but no `test` script. Add:

```json
"test": "jest"
```

inside `"scripts"`:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "test": "jest"
}
```

- [ ] **Step 2: Run unit tests**

Run:

```bash
npm test -- --runInBand
```

Expected: PASS, with Google translation tests removed and `uniqueSlug` tests included.

- [ ] **Step 3: Run type check**

Run:

```bash
npx tsc --noEmit
```

Expected: PASS.

- [ ] **Step 4: Run lint and record pre-existing issues**

Run:

```bash
npm run lint
```

Expected: It may still fail on unrelated pre-existing React/Next lint issues:

```text
app/admin/layout.tsx: no-html-link-for-pages
app/page.tsx: no-html-link-for-pages
components/ArticleEditor.tsx: no-html-link-for-pages if the back link was not converted
components/FeaturedCard.tsx: react-hooks/purity Date.now
components/NewsCard.tsx: react-hooks/purity Date.now
components/SideCard.tsx: react-hooks/purity Date.now
components/ThemeToggle.tsx: react-hooks/set-state-in-effect
```

Fix only the `ArticleEditor.tsx` link if this plan introduced or kept that lint error. Leave the unrelated lint cleanup for a separate task unless the user asks to include it.

- [ ] **Step 5: Build**

Run:

```bash
npm run build
```

Expected: PASS, assuming required Supabase env vars are present. If env vars are missing, record the exact missing variable and do not claim production readiness.

- [ ] **Step 6: Local smoke test**

Start dev server:

```bash
npm run dev
```

Manual checks:

```text
GET /admin/articles shows pending rows with English fallback titles.
GET /admin/articles/[id] shows EN source fields, empty VN fields, summary textarea, and Crawl lúc.
Click Lưu nháp with partial VN fields; page stays pending and values persist after refresh.
Click Publish with missing summary; inline error appears and no API call succeeds.
Click Publish with all three VN fields; row becomes published, slug is generated, translated_at and published_at are set.
GET /tin-tuc shows only published rows.
```

- [ ] **Step 7: Commit verification script change**

```bash
git add package.json package-lock.json
git commit -m "chore: add test script"
```

Only include `package-lock.json` if npm modified it.

---

## Self-Review

- Spec coverage: Schema nullable/wipe is Task 1. Crawl no-translate flow and Telegram copy are Task 3. Admin manual editor is Task 4. Backend draft/publish/reject contract is Task 5. Cleanup is Task 6. Tests are Task 2 and Task 8. Docs/env updates are Task 7.
- Placeholder scan: No implementation step uses TBD/TODO/fill-in language. Each code-changing task includes concrete snippets and expected commands.
- Type consistency: `title_vi`, `content_vi`, `summary_vi`, `slug`, and `translated_at` are nullable in Task 1 and handled with fallback/validation in Tasks 3-5. `uniqueSlug(base, exists)` signature matches tests and API usage.
