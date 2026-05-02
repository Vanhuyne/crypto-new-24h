import { translateText, translateArticleMeta, translateBody } from '@/lib/translate/google'
import { RSSItem } from '@/lib/types'

global.fetch = jest.fn()

const mockFetch = (text: string) =>
  (fetch as jest.Mock).mockResolvedValueOnce({
    ok: true,
    json: async () => ({ data: { translations: [{ translatedText: text }] } }),
  })

beforeEach(() => {
  (fetch as jest.Mock).mockReset()
})

describe('translateText', () => {
  it('returns translated text', async () => {
    mockFetch('Bitcoin tăng cao')
    const result = await translateText('Bitcoin hits high')
    expect(result).toBe('Bitcoin tăng cao')
  })

  it('throws on API error', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 403 })
    await expect(translateText('test')).rejects.toThrow('403')
  })
})

describe('translateArticleMeta', () => {
  it('translates title and summary, generates slug, leaves body untouched', async () => {
    mockFetch('Bitcoin tăng cao')
    mockFetch('Tóm tắt bài viết.')

    const item: RSSItem = {
      title: 'Bitcoin hits high', content: 'Article body content here.',
      link: 'https://coindesk.com/1', sourceName: 'CoinDesk',
      thumbnail: null, pubDate: '2026-05-01T10:00:00Z',
    }

    const result = await translateArticleMeta(item)
    expect(result.title_vi).toBe('Bitcoin tăng cao')
    expect(result.slug).toContain('bitcoin-tang-cao')
    expect(result.summary_vi).toContain('Tóm tắt bài viết')
    expect(fetch).toHaveBeenCalledTimes(2)
  })
})

describe('translateBody', () => {
  it('returns empty string for empty input without calling API', async () => {
    const result = await translateBody('')
    expect(result).toBe('')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('translates short body in a single call', async () => {
    mockFetch('Đây là bản dịch tiếng Việt.')
    const result = await translateBody('This is the English body.')
    expect(result).toBe('Đây là bản dịch tiếng Việt.')
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('chunks very long body across multiple calls', async () => {
    const para = 'Lorem ipsum dolor sit amet. '.repeat(100)
    const longBody = Array.from({ length: 8 }, () => para).join('\n\n')
    for (let i = 0; i < 20; i++) mockFetch(`Chunk ${i}`)
    const result = await translateBody(longBody)
    expect(result.split('\n\n').length).toBeGreaterThan(1)
    expect((fetch as jest.Mock).mock.calls.length).toBeGreaterThan(1)
  })
})
