import { fetchCoinData } from '@/lib/market/coingecko'
global.fetch = jest.fn()

describe('fetchCoinData', () => {
  it('returns prices and global data', async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ bitcoin: { usd: 95000 }, ethereum: { usd: 3500 } }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { market_cap_percentage: { btc: 55.2 }, total_market_cap: { usd: 3e12 } } }) })
    const result = await fetchCoinData()
    expect(result.btcPrice).toBe(95000)
    expect(result.ethPrice).toBe(3500)
    expect(result.btcDominance).toBe(55.2)
  })

  it('throws on API error', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false })
    await expect(fetchCoinData()).rejects.toThrow('CoinGecko')
  })
})
