import { Article } from '@/lib/types'
import Link from 'next/link'

export default function SideCard({ article, delay = '0s' }: { article: Article; delay?: string }) {
  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime()
    const h = Math.floor(diff / 3600000)
    return h < 1 ? 'Vừa đăng' : `${h} giờ trước`
  }

  return (
    <Link href={`/tin-tuc/${article.slug}`} style={{ textDecoration: 'none', flex: 1 }}>
      <div className="anim" style={{
        animationDelay: delay,
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 12, padding: 20, cursor: 'pointer',
        transition: 'all .25s', height: '100%',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.08em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>
          <span style={{ color: 'var(--accent)' }}>{article.source_name}</span>
          <span>·</span>
          <span>{timeAgo(article.published_at!)}</span>
        </div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 19, fontWeight: 500, lineHeight: 1.35, color: 'var(--text)', letterSpacing: '-.01em', marginBottom: 10, flex: 1 }}>
          {article.title_vi}
        </h3>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {article.summary_vi}
        </p>
      </div>
    </Link>
  )
}
