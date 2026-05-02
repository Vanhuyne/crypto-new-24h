import { NextRequest, NextResponse } from 'next/server'
import { fetchCoinData } from '@/lib/market/coingecko'
import { fetchFearGreed } from '@/lib/market/feargreed'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  if (request.headers.get('x-cron-secret') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [coinData, fearGreed] = await Promise.all([fetchCoinData(), fetchFearGreed()])
  const supabase = createAdminClient()

  const { error } = await supabase.from('market_snapshots').insert({
    fear_greed: fearGreed.value, fear_greed_label: fearGreed.label,
    btc_price: coinData.btcPrice, eth_price: coinData.ethPrice,
    btc_dominance: coinData.btcDominance, total_market_cap: coinData.totalMarketCap,
    recorded_at: new Date().toISOString(),
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
