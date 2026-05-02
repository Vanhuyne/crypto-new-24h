export interface CoinData {
  btcPrice: number
  ethPrice: number
  btcDominance: number
  totalMarketCap: number
}

export async function fetchCoinData(): Promise<CoinData> {
  const [priceRes, globalRes] = await Promise.all([
    fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd'),
    fetch('https://api.coingecko.com/api/v3/global'),
  ])
  if (!priceRes.ok || !globalRes.ok) throw new Error('CoinGecko API error')
  const price = await priceRes.json()
  const global = await globalRes.json()
  return {
    btcPrice: price.bitcoin.usd,
    ethPrice: price.ethereum.usd,
    btcDominance: global.data.market_cap_percentage.btc,
    totalMarketCap: global.data.total_market_cap.usd,
  }
}
