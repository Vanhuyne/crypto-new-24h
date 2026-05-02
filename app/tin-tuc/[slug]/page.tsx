import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('articles')
    .select('title_vi, summary_vi').eq('slug', slug).single()
  if (!data) return {}
  return { title: `${data.title_vi} — CryptoVN`, description: data.summary_vi }
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: article } = await supabase
    .from('articles').select('*')
    .eq('slug', slug).eq('status', 'published').single()
  if (!article) notFound()

  const paragraphs = (article.content_vi ?? '').split('\n').map((p: string) => p.trim()).filter(Boolean)

  return (
    <main>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '56px 32px 80px' }}>
        {/* Back link */}
        <Link href="/tin-tuc" className="anim anim-1" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.18em',
          textTransform: 'uppercase', color: 'var(--text-muted)', textDecoration: 'none',
          marginBottom: 24,
        }}>
          ← Quay lại tin tức
        </Link>

        {/* Caption row */}
        <div className="anim anim-2" style={{
          display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
          fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.14em',
          textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 16,
        }}>
          <span style={{ color: 'var(--accent)' }}>{article.source_name}</span>
          <span>·</span>
          <span>{new Date(article.published_at).toLocaleString('vi-VN')}</span>
        </div>

        {/* Title */}
        <h1 className="anim anim-2" style={{
          fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 600, lineHeight: 1.2,
          letterSpacing: '-.02em', color: 'var(--text)', marginBottom: 18,
        }}>
          {article.title_vi}
        </h1>

        {/* Summary */}
        {article.summary_vi && (
          <p className="anim anim-3" style={{
            fontFamily: 'var(--font-display)', fontSize: 19, fontStyle: 'italic',
            lineHeight: 1.6, color: 'var(--text-mid)', marginBottom: 32,
            paddingLeft: 16, borderLeft: '2px solid var(--accent)',
          }}>
            {article.summary_vi}
          </p>
        )}

        {/* Thumbnail */}
        {article.thumbnail && (
          <div className="anim anim-3" style={{
            position: 'relative', width: '100%', aspectRatio: '16 / 9',
            borderRadius: 12, overflow: 'hidden',
            border: '1px solid var(--border)', marginBottom: 36,
            background: 'var(--surface-2)',
          }}>
            <Image
              src={article.thumbnail}
              alt={article.title_vi}
              fill
              sizes="(max-width: 760px) 100vw, 760px"
              style={{ objectFit: 'cover' }}
            />
          </div>
        )}

        {/* Body */}
        <article className="anim anim-4" style={{
          fontSize: 16, lineHeight: 1.8, color: 'var(--text)',
          fontFamily: 'var(--font-ui)',
        }}>
          {paragraphs.length > 0 ? (
            paragraphs.map((p: string, i: number) => (
              <p key={i} style={{ marginBottom: 18 }}>{p}</p>
            ))
          ) : (
            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: 18 }}>
              Bản dịch tiếng Việt đầy đủ chưa sẵn sàng. Bạn có thể đọc bài gốc tiếng Anh ở đường dẫn bên dưới.
            </p>
          )}
        </article>

        {/* Source link */}
        <div style={{
          marginTop: 48, paddingTop: 24,
          borderTop: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
        }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.12em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Bài gốc tiếng Anh
          </span>
          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '.1em',
              textTransform: 'uppercase', color: 'var(--accent)', textDecoration: 'none',
              border: '1px solid var(--border)', padding: '8px 16px', borderRadius: 6,
            }}
          >
            {article.source_name} →
          </a>
        </div>
      </div>
    </main>
  )
}
