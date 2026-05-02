import { translateText, translateArticle } from '@/lib/translate/google'
import { RSSItem } from '@/lib/types'

global.fetch = jest.fn()

const mockFetch = (text: string) =>
  (fetch as jest.Mock).mockResolvedValueOnce({
    ok: true,
    json: async () => ({ data: { translations: [{ translatedText: text }] } }),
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

describe('translateArticle', () => {
  it('returns translated fields and slug', async () => {
    mockFetch('Bitcoin tăng cao')
    mockFetch('Nội dung bài viết.')

    const item: RSSItem = {
      title: 'Bitcoin hits high', content: 'Article content.',
      link: 'https://coindesk.com/1', sourceName: 'CoinDesk',
      thumbnail: null, pubDate: '2026-05-01T10:00:00Z',
    }

    const result = await translateArticle(item)
    expect(result.title_vi).toBe('Bitcoin tăng cao')
    expect(result.slug).toContain('bitcoin-tang-cao')
    expect(result.summary_vi).toBeTruthy()
    expect(result.content_vi).toBe('Nội dung bài viết.')
  })
})
