import { createClient } from '@/lib/supabase/server'
import FearGreedWidget from '@/components/FearGreedWidget'
import PriceBanner from '@/components/PriceBanner'
import { MarketSnapshot } from '@/lib/types'

export const revalidate = 900

const EMOJI: Record<string, string> = {
  'Extreme Fear': '😱', 'Fear': '😰', 'Neutral': '😐', 'Greed': '😏', 'Extreme Greed': '🤑',
}

export default async function MarketPage() {
  const supabase = await createClient()
  const [{ data: latest }, { data: history }] = await Promise.all([
    supabase.from('market_snapshots').select('*').order('recorded_at', { ascending: false }).limit(1),
    supabase.from('market_snapshots')
      .select('id, fear_greed, fear_greed_label, btc_price, recorded_at')
      .order('recorded_at', { ascending: false }).limit(30),
  ])

  const snapshot = latest?.[0] as MarketSnapshot | undefined

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold">Thị trường Crypto</h1>
      {snapshot && (
        <div className="space-y-4">
          <PriceBanner snapshot={snapshot} />
          <FearGreedWidget snapshot={snapshot} />
        </div>
      )}
      <section>
        <h2 className="text-lg font-semibold mb-4">Lịch sử Fear & Greed (30 mốc gần nhất)</h2>
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Thời gian', 'Chỉ số', 'Trạng thái', 'Giá BTC'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {history?.map((r: Partial<MarketSnapshot>) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-500">{new Date(r.recorded_at!).toLocaleString('vi-VN')}</td>
                  <td className="px-4 py-3 font-bold">{r.fear_greed}</td>
                  <td className="px-4 py-3">{EMOJI[r.fear_greed_label!]} {r.fear_greed_label}</td>
                  <td className="px-4 py-3">${r.btc_price?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
