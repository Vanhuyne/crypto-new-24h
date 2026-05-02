import { createClient } from '@/lib/supabase/server'
import FearGreedGauge from '@/components/FearGreedGauge'
import StatCard from '@/components/StatCard'
import { MarketSnapshot } from '@/lib/types'

export const revalidate = 900

const EMOJI: Record<string, string> = {
  'Extreme Fear': '😱', 'Fear': '😰', 'Neutral': '😐', 'Greed': '😏', 'Extreme Greed': '🤑',
}

const usd = (v: number) => `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`

export default async function MarketPage() {
  const supabase = await createClient()
  const [{ data: latest }, { data: history }] = await Promise.all([
    supabase.from('market_snapshots').select('*').order('recorded_at', { ascending: false }).limit(1),
    supabase.from('market_snapshots')
      .select('id, fear_greed, fear_greed_label, btc_price, recorded_at')
      .order('recorded_at', { ascending: false }).limit(30),
  ])

  const snapshot = latest?.[0] as MarketSnapshot | undefined
  const rows = (history ?? []) as Pick<MarketSnapshot, 'id' | 'fear_greed' | 'fear_greed_label' | 'btc_price' | 'recorded_at'>[]

  return (
    <main>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
        {/* ── HEADER ── */}
        <section style={{ padding: '56px 0 32px' }} className="anim anim-1">
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            Thị trường Crypto
            <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, var(--border), transparent)' }} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 44, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-.02em', color: 'var(--text)' }}>
            Tâm lý thị trường &amp; chỉ số
          </h1>
          <p style={{ marginTop: 12, fontSize: 14, color: 'var(--text-mid)', maxWidth: 640, lineHeight: 1.65 }}>
            Dữ liệu Fear &amp; Greed Index từ alternative.me, giá BTC/ETH và vốn hóa thị trường từ CoinGecko.
            Cập nhật mỗi 15 phút.
          </p>
        </section>

        {/* ── HERO STATS ── */}
        {snapshot ? (
          <section style={{ padding: '8px 0 40px', display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24, alignItems: 'start' }}>
            <div className="anim anim-2">
              <FearGreedGauge value={snapshot.fear_greed} label={snapshot.fear_greed_label} recordedAt={snapshot.recorded_at} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              <StatCard icon="₿" label="Bitcoin" value={usd(snapshot.btc_price)} sub="BTC/USD · CoinGecko" delay=".2s" />
              <StatCard icon="⟠" label="Ethereum" value={usd(snapshot.eth_price)} sub="ETH/USD · CoinGecko" delay=".2s" />
              <StatCard icon="◎" label="Vốn hóa TT" value={`$${(snapshot.total_market_cap / 1e12).toFixed(2)}T`} sub="Tổng thị trường toàn cầu" delay=".3s" />
              <StatCard icon="◈" label="BTC Dominance" value={`${snapshot.btc_dominance.toFixed(1)}%`} sub="Tỷ lệ vốn hóa Bitcoin" delay=".3s" />
            </div>
          </section>
        ) : (
          <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12, letterSpacing: '.06em' }}>
            Chưa có snapshot nào. Chạy cron để lấy dữ liệu.
          </div>
        )}

        {/* ── DIVIDER ── */}
        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, var(--border), transparent)', margin: '8px 0' }} />

        {/* ── HISTORY ── */}
        {rows.length > 0 && (
          <section style={{ padding: '40px 0 64px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              Lịch sử Fear &amp; Greed · 30 mốc gần nhất
              <span style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, var(--border), transparent)' }} />
            </div>

            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12, overflow: 'hidden',
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ background: 'var(--surface-2)' }}>
                    {['Thời gian', 'Chỉ số', 'Trạng thái', 'Giá BTC'].map((h) => (
                      <th key={h} style={{
                        textAlign: 'left', padding: '14px 20px',
                        fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.14em',
                        textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 500,
                        borderBottom: '1px solid var(--border)',
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => {
                    const v = r.fear_greed ?? 0
                    const color = v <= 25 ? 'var(--negative)' : v <= 45 ? '#ff8c42' : v <= 55 ? 'var(--gold)' : v <= 75 ? '#a8e063' : 'var(--positive)'
                    return (
                      <tr key={r.id} style={{ borderBottom: i === rows.length - 1 ? 'none' : '1px solid var(--border)' }}>
                        <td style={{ padding: '14px 20px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                          {new Date(r.recorded_at!).toLocaleString('vi-VN')}
                        </td>
                        <td style={{ padding: '14px 20px', fontFamily: 'var(--font-mono)', fontWeight: 700, color, fontSize: 16 }}>
                          {v}
                        </td>
                        <td style={{ padding: '14px 20px', color: 'var(--text)' }}>
                          {EMOJI[r.fear_greed_label!] ?? ''} {r.fear_greed_label}
                        </td>
                        <td style={{ padding: '14px 20px', fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>
                          ${r.btc_price?.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
