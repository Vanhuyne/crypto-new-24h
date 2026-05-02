import { MarketSnapshot } from '@/lib/types'

const usd = (v: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)

export default function PriceBanner({ snapshot }: { snapshot: MarketSnapshot }) {
  const items = [
    { label: 'BTC', value: usd(snapshot.btc_price) },
    { label: 'ETH', value: usd(snapshot.eth_price) },
    { label: 'BTC Dominance', value: `${snapshot.btc_dominance.toFixed(1)}%` },
    { label: 'Market Cap', value: `$${(snapshot.total_market_cap / 1e12).toFixed(2)}T` },
  ]
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map(i => (
        <div key={i.label} className="bg-white rounded-xl border p-4">
          <div className="text-xs text-gray-500">{i.label}</div>
          <div className="text-xl font-bold mt-1">{i.value}</div>
        </div>
      ))}
    </div>
  )
}
