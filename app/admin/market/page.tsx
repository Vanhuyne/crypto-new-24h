import { createClient } from '@/lib/supabase/server'
import { MarketSnapshot } from '@/lib/types'

export default async function AdminMarketPage() {
  const supabase = await createClient()
  const { data: rows } = await supabase
    .from('market_snapshots')
    .select('*')
    .order('recorded_at', { ascending: false })
    .limit(48)

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Market Snapshots (48h)</h1>
      <div className="bg-white rounded border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Thời gian', 'F&G', 'Trạng thái', 'BTC', 'ETH'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows?.map((r: MarketSnapshot) => (
              <tr key={r.id}>
                <td className="px-4 py-2 text-gray-500">{new Date(r.recorded_at).toLocaleString('vi-VN')}</td>
                <td className="px-4 py-2 font-bold">{r.fear_greed}</td>
                <td className="px-4 py-2">{r.fear_greed_label}</td>
                <td className="px-4 py-2">${r.btc_price.toLocaleString()}</td>
                <td className="px-4 py-2">${r.eth_price.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
