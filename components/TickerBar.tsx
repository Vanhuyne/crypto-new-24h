import { createClient } from '@/lib/supabase/server'

interface TickerItem {
  name: string
  price: string
  change: string
  up: boolean
}

export default async function TickerBar() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('market_snapshots')
    .select('btc_price, eth_price')
    .order('recorded_at', { ascending: false })
    .limit(1)
    .single()

  const btc = data?.btc_price ?? 0
  const eth = data?.eth_price ?? 0

  const items: TickerItem[] = [
    { name: 'BTC', price: btc ? `$${btc.toLocaleString()}` : '$--', change: '24h', up: true },
    { name: 'ETH', price: eth ? `$${eth.toLocaleString()}` : '$--', change: '24h', up: true },
    { name: 'SOL', price: '$--', change: '24h', up: true },
    { name: 'BNB', price: '$--', change: '24h', up: true },
    { name: 'XRP', price: '$--', change: '24h', up: true },
    { name: 'DOGE', price: '$--', change: '24h', up: false },
    { name: 'ADA', price: '$--', change: '24h', up: true },
    { name: 'AVAX', price: '$--', change: '24h', up: false },
  ]

  const doubled = [...items, ...items]

  return (
    <div style={{
      position: 'relative', zIndex: 10,
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      height: 36, display: 'flex', alignItems: 'center', overflow: 'hidden',
      fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '.04em',
    }}>
      <div style={{
        flexShrink: 0, padding: '0 16px',
        color: 'var(--accent)', fontWeight: 700,
        letterSpacing: '.12em', fontSize: 10,
        textTransform: 'uppercase',
        borderRight: '1px solid var(--border)',
        height: '100%', display: 'flex', alignItems: 'center',
        background: 'var(--surface)', zIndex: 2,
      }}>
        LIVE
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{
          display: 'flex', gap: 0,
          animation: 'ticker 32s linear infinite',
          whiteSpace: 'nowrap',
        }}>
          {doubled.map((item, i) => (
            <div key={i} style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '0 28px', borderRight: '1px solid var(--border)',
            }}>
              <span style={{ color: 'var(--text-muted)' }}>{item.name}</span>
              <span style={{ color: 'var(--text)', fontWeight: 700 }}>{item.price}</span>
              <span style={{ color: item.up ? 'var(--positive)' : 'var(--negative)' }}>
                {item.up ? '▲' : '▼'} {item.change}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
