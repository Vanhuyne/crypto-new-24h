import { fetchFearGreed } from '@/lib/market/feargreed'
global.fetch = jest.fn()

describe('fetchFearGreed', () => {
  it('returns value and label', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: [{ value: '72', value_classification: 'Greed' }] }),
    })
    const result = await fetchFearGreed()
    expect(result.value).toBe(72)
    expect(result.label).toBe('Greed')
  })
})
