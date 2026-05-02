import Parser from 'rss-parser'
import { RSSItem } from '@/lib/types'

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

function extractThumbnail(item: FeedItem): string | null {
  const url = item['media:content']?.$?.url
  if (url) return url
  const match = (item.content ?? '').match(/<img[^>]+src="([^"]+)"/)
  return match?.[1] ?? null
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export async function crawlFeeds(): Promise<RSSItem[]> {
  const results: RSSItem[] = []
  await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const parsed = await parser.parseURL(feed.url)
      for (const item of parsed.items.slice(0, 10)) {
        if (!item.title || !item.link) continue
        results.push({
          title: item.title,
          content: stripHtml(item.contentSnippet ?? item.content ?? ''),
          link: item.link,
          sourceName: feed.name,
          thumbnail: extractThumbnail(item),
          pubDate: item.pubDate ?? new Date().toISOString(),
        })
      }
    })
  )
  return results
}
