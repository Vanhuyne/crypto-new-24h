import { Article } from '@/lib/types'
import Link from 'next/link'
import SafeImage from './SafeImage'

const COIN_COLORS: Record<string, { bg: string; text: string; symbol: string }> = {
  CoinDesk:     { bg: 'rgba(247,147,26,.06)', text: 'rgba(247,147,26,.15)', symbol: '₿' },
  CoinTelegraph:{ bg: 'rgba(98,126,234,.06)', text: 'rgba(98,126,234,.15)', symbol: '⟠' },
  Decrypt:      { bg: 'rgba(153,69,255,.06)', text: 'rgba(153,69,255,.15)', symbol: '◎' },
}

export default function NewsCard({ article }: { article: Article }) {
  const meta = COIN_COLORS[article.source_name] ?? { bg: 'rgba(0,229,179,.04)', text: 'rgba(0,229,179,.12)', symbol: '◈' }

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime()
    const h = Math.floor(diff / 3600000)
    return h < 1 ? 'Vừa đăng' : `${h} giờ trước`
  }

  return (
    <Link href={`/tin-tuc/${article.slug}`} style={{ textDecoration: 'none' }}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
        transition: 'all .25s', display: 'flex', flexDirection: 'column', height: '100%',
      }}>
        {/* Thumbnail */}
        <div style={{ height: 140, background: `linear-gradient(135deg, var(--surface-2), var(--bg))`, position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
          {(() => {
            const placeholder = (
              <svg viewBox="0 0 300 140" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                <rect width="300" height="140" fill={meta.bg.replace('06', '10')} />
                <circle cx="240" cy="30" r="60" fill={meta.bg} />
                <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontFamily="monospace" fontSize="36" fill={meta.text} fontWeight="bold">
                  {meta.symbol}
                </text>
              </svg>
            )
            return article.thumbnail ? (
              <SafeImage
                src={article.thumbnail}
                alt={article.title_vi}
                fill
                sizes="(max-width: 1240px) 33vw, 400px"
                style={{ objectFit: 'cover' }}
                fallback={placeholder}
              />
            ) : placeholder
          })()}
        </div>

        {/* Body */}
        <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 10 }}>
            {article.source_name}
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 500, lineHeight: 1.35, color: 'var(--text)', letterSpacing: '-.01em', marginBottom: 10, flex: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {article.title_vi}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '.06em' }}>
              {timeAgo(article.published_at!)}
            </span>
            <span style={{ background: 'var(--tag-bg)', border: '1px solid rgba(0,229,179,.15)', color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '.1em', textTransform: 'uppercase', padding: '3px 8px', borderRadius: 4 }}>
              Crypto
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
