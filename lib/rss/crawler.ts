import Parser from 'rss-parser'
import { RSSItem } from '@/lib/types'
import { extractArticleBody } from './extract'

type FeedItem = Parser.Item & {
  'media:content'?: { $?: { url?: string } }
}

const parser = new Parser<Record<string, unknown>, FeedItem>({
  customFields: { item: [['media:content', 'media:content']] },
})

const FEEDS = [
  { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', name: 'CoinDesk' },
  { url: 'https://cointelegraph.com/rss', name: 'CoinTelegraph' },
  { url: 'https://decrypt.co/feed', name: 'Decrypt' },
]

const PER_FEED_LIMIT = 10
const EXTRACT_CONCURRENCY = 4

function extractThumbnail(item: FeedItem): string | null {
  const url = item['media:content']?.$?.url
  if (url) return url
  const match = (item.content ?? '').match(/<img[^>]+src="([^"]+)"/)
  return match?.[1] ?? null
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let cursor = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const i = cursor++
      out[i] = await fn(items[i])
    }
  })
  await Promise.all(workers)
  return out
}

export async function crawlFeeds(): Promise<RSSItem[]> {
  const settled = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const parsed = await parser.parseURL(feed.url)
      const items = parsed.items.slice(0, PER_FEED_LIMIT).filter((it) => it.title && it.link)
      return { feed, items }
    })
  )

  const flat: { item: FeedItem; sourceName: string }[] = []
  for (const r of settled) {
    if (r.status === 'fulfilled') {
      for (const item of r.value.items) flat.push({ item, sourceName: r.value.feed.name })
    }
  }

  const enriched = await mapWithConcurrency(flat, EXTRACT_CONCURRENCY, async ({ item, sourceName }): Promise<RSSItem> => {
    const link = item.link!
    const fallback = stripHtml(item.content ?? item.contentSnippet ?? '')
    const extracted = await extractArticleBody(link)
    return {
      title: item.title!,
      content: extracted ?? fallback,
      link,
      sourceName,
      thumbnail: extractThumbnail(item),
      pubDate: item.pubDate ?? new Date().toISOString(),
    }
  })

  return enriched
}
