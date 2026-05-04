import { createClient } from '@/lib/supabase/server'
import { Article, MarketSnapshot } from '@/lib/types'
import FearGreedGauge from '@/components/FearGreedGauge'
import StatCard from '@/components/StatCard'
import FeaturedCard from '@/components/FeaturedCard'
import SideCard from '@/components/SideCard'
import NewsCard from '@/components/NewsCard'
import Link from 'next/link'

export const revalidate = 300

const usd = (v: number) => `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`

export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: articles }, { data: snapshots }] = await Promise.all([
    supabase.from('articles').select('*').eq('status', 'published')
      .order('published_at', { ascending: false }).limit(10),
    supabase.from('market_snapshots').select('*')
      .order('recorded_at', { ascending: false }).limit(1),
  ])

  const snapshot = snapshots?.[0] as MarketSnapshot | undefined
  const all = (articles ?? []) as Article[]
  const featured = all.find((a) => a.thumbnail) ?? all[0]
  const rest = featured ? all.filter((a) => a.id !== featured.id) : all
  const sideArticles = rest.slice(0, 3)
  const newsArticles = rest.slice(3)

  return (
    <main>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>

        {/* ── MARKET HERO ── */}
        <section style={{ padding: '48px 0 40px', display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24, alignItems: 'start' }}>

          {/* Fear & Greed */}
          <div className="anim anim-1">
            {snapshot ? (
              <FearGreedGauge value={snapshot.fear_greed} label={snapshot.fear_greed_label} recordedAt={snapshot.recorded_at} />
            ) : (
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                Chưa có dữ liệu
              </div>
            )}
          </div>

          {/* Market Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            <StatCard icon="₿" label="Bitcoin" value={snapshot ? usd(snapshot.btc_price) : '$--'} sub="BTC/USD · CoinGecko" delay=".2s" />
            <StatCard icon="⟠" label="Ethereum" value={snapshot ? usd(snapshot.eth_price) : '$--'} sub="ETH/USD · CoinGecko" delay=".2s" />
            <StatCard icon="◎" label="Vốn hóa TT" value={snapshot ? `$${(snapshot.total_market_cap / 1e12).toFixed(2)}T` : '$--'} sub="Tổng thị trường toàn cầu" delay=".3s" />
            <StatCard icon="◈" label="BTC Dominance" value={snapshot ? `${snapshot.btc_dominance.toFixed(1)}%` : '--'} sub="Tỷ lệ vốn hóa Bitcoin" delay=".3s" />
          </div>
        </section>

        {/* ── DIVIDER ── */}
        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--border), transparent)', margin: '8px 0' }} />

        {/* ── FEATURED ARTICLES ── */}
        {(featured || sideArticles.length > 0) && (
          <section style={{ padding: '40px 0 32px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }} className="anim anim-1">
              Bài viết nổi bật
              <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, var(--border), transparent)' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'stretch' }}>
              {featured && (
                <div className="anim anim-2">
                  <FeaturedCard article={featured} />
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {sideArticles.map((a, i) => (
                  <SideCard key={a.id} article={a} delay={`${(i + 3) * 0.1}s`} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── NEWS GRID ── */}
        {newsArticles.length > 0 && (
          <section style={{ padding: '40px 0 64px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              Tin tức mới nhất
              <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, var(--border), transparent)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {newsArticles.map((a) => (
                <NewsCard key={a.id} article={a} />
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 40 }}>
              <Link href="/tin-tuc" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--accent)', textDecoration: 'none', border: '1px solid var(--border)', padding: '10px 24px', borderRadius: 8 }}>
                Xem tất cả tin tức →
              </Link>
            </div>
          </section>
        )}

        {/* Empty state */}
        {!featured && (
          <div style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '.06em' }}>
            Chưa có bài viết nào. Chạy cron để crawl tin tức.
          </div>
        )}

      </div>
    </main>
  )
}
