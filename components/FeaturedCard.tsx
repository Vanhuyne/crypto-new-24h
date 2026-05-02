import { Article } from '@/lib/types'
import Link from 'next/link'

export default function FeaturedCard({ article }: { article: Article }) {
  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime()
    const h = Math.floor(diff / 3600000)
    return h < 1 ? 'Vừa đăng' : `${h} giờ trước`
  }

  return (
    <Link href={`/tin-tuc/${article.slug}`} style={{ textDecoration: 'none' }}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 16, overflow: 'hidden', cursor: 'pointer',
        transition: 'all .3s', display: 'flex', flexDirection: 'column',
        height: '100%',
      }}>
        {/* Image area */}
        <div style={{ height: 260, background: 'linear-gradient(135deg, #0d2040 0%, #0a1828 40%, #060f1a 100%)', position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
          <svg style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, opacity: .5 }} viewBox="0 0 800 80" preserveAspectRatio="none">
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00e5b3" stopOpacity=".3"/>
                <stop offset="100%" stopColor="#00e5b3" stopOpacity="0"/>
              </linearGradient>
            </defs>
            <path d="M0,65 L100,62 L200,45 L300,42 L400,22 L500,14 L600,8 L700,6 L800,0 L800,80 L0,80Z" fill="url(#chartGrad)"/>
            <path d="M0,65 L100,62 L200,45 L300,42 L400,22 L500,14 L600,8 L700,6 L800,0" fill="none" stroke="#00e5b3" strokeWidth={2} opacity=".7"/>
          </svg>
          <div style={{
            position: 'absolute', top: 16, left: 16,
            background: 'var(--gold-dim)', border: '1px solid var(--gold)',
            color: 'var(--gold)', fontFamily: 'var(--font-mono)',
            fontSize: 9, letterSpacing: '.18em', textTransform: 'uppercase',
            padding: '4px 10px', borderRadius: 4,
          }}>
            ⚡ NỔI BẬT
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '28px 32px 32px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.1em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 16 }}>
            <span style={{ color: 'var(--accent)' }}>{article.source_name}</span>
            <span>·</span>
            <span>{timeAgo(article.published_at!)}</span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 600, lineHeight: 1.25, color: 'var(--text)', letterSpacing: '-.02em', marginBottom: 14, flex: 1 }}>
            {article.title_vi}
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-mid)', lineHeight: 1.7, marginBottom: 24 }}>
            {article.summary_vi}
          </p>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--accent)' }}>
            Đọc bài đầy đủ <span>→</span>
          </span>
        </div>
      </div>
    </Link>
  )
}
