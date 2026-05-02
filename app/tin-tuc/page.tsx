import { createClient } from '@/lib/supabase/server'
import NewsCard from '@/components/NewsCard'
import { Article } from '@/lib/types'

export const revalidate = 300
const PAGE_SIZE = 24

export default async function NewsListPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1)
  const from = (page - 1) * PAGE_SIZE

  const supabase = await createClient()
  const { data: articles, count } = await supabase
    .from('articles').select('*', { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(from, from + PAGE_SIZE - 1)

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))
  const list = (articles ?? []) as Article[]

  return (
    <main>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
        {/* ── HEADER ── */}
        <section style={{ padding: '56px 0 32px' }} className="anim anim-1">
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            Tất cả tin tức
            <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, var(--border), transparent)' }} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 44, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-.02em', color: 'var(--text)' }}>
            Crypto &amp; Tài chính · Tiếng Việt
          </h1>
          <p style={{ marginTop: 12, fontSize: 14, color: 'var(--text-mid)', maxWidth: 640, lineHeight: 1.65 }}>
            Tổng hợp tin tức được dịch tự động từ các nguồn uy tín quốc tế: CoinDesk, CoinTelegraph, Decrypt.
            {count != null && ` · ${count.toLocaleString('vi-VN')} bài đã đăng.`}
          </p>
        </section>

        {/* ── GRID ── */}
        {list.length > 0 ? (
          <section style={{ padding: '8px 0 48px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }} className="anim anim-2">
              {list.map((a) => (
                <NewsCard key={a.id} article={a} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 48 }}>
                {page > 1 && (
                  <a href={`/tin-tuc?page=${page - 1}`} style={pagerLink}>
                    ← Trang trước
                  </a>
                )}
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', letterSpacing: '.08em' }}>
                  {page} / {totalPages}
                </span>
                {page < totalPages && (
                  <a href={`/tin-tuc?page=${page + 1}`} style={pagerLink}>
                    Trang sau →
                  </a>
                )}
              </div>
            )}
          </section>
        ) : (
          <div style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '.06em' }}>
            Chưa có bài viết nào. Chạy cron để crawl tin tức.
          </div>
        )}
      </div>
    </main>
  )
}

const pagerLink: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '.1em',
  textTransform: 'uppercase', color: 'var(--accent)', textDecoration: 'none',
  border: '1px solid var(--border)', padding: '8px 18px', borderRadius: 6,
}
