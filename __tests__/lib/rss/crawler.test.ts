jest.mock('@/lib/rss/extract', () => ({
  extractArticleBody: jest.fn().mockResolvedValue('Full extracted body content here.'),
}))

jest.mock('rss-parser', () =>
  jest.fn().mockImplementation(() => ({
    parseURL: jest.fn().mockResolvedValue({
      items: [{
        title: 'Bitcoin hits high',
        link: 'https://coindesk.com/article/1',
        contentSnippet: 'Bitcoin reached a new all-time high.',
        pubDate: '2026-05-01T10:00:00Z',
      }],
    }),
  }))
)

import { crawlFeeds } from '@/lib/rss/crawler'

describe('crawlFeeds', () => {
  it('returns array of RSS items', async () => {
    const items = await crawlFeeds()
    expect(Array.isArray(items)).toBe(true)
    expect(items.length).toBeGreaterThan(0)
  })

  it('each item has required fields and uses extracted body', async () => {
    const items = await crawlFeeds()
    for (const item of items) {
      expect(item.title).toBeTruthy()
      expect(item.link).toBeTruthy()
      expect(item.sourceName).toBeTruthy()
      expect(item.content).toBe('Full extracted body content here.')
    }
  })
})
