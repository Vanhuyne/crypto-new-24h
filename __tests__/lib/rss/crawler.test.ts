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
  it('returns { items, stats }', async () => {
    const result = await crawlFeeds()
    expect(Array.isArray(result.items)).toBe(true)
    expect(result.items.length).toBeGreaterThan(0)
    expect(result.stats).toBeDefined()
    expect(result.stats.feedsAttempted).toBeGreaterThan(0)
    expect(result.stats.itemsConsidered).toBe(result.items.length)
  })

  it('each item has required fields and uses extracted body', async () => {
    const { items } = await crawlFeeds()
    for (const item of items) {
      expect(item.title).toBeTruthy()
      expect(item.link).toBeTruthy()
      expect(item.sourceName).toBeTruthy()
      expect(item.content).toBe('Full extracted body content here.')
    }
  })

  it('stats reflects no failures when all feeds parse', async () => {
    const { stats } = await crawlFeeds()
    expect(stats.feedsFailed).toBe(0)
    expect(stats.failedFeeds).toEqual([])
    expect(stats.extractFailed).toBe(0)
  })
})
