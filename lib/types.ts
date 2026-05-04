export type ArticleStatus = 'pending' | 'published' | 'rejected'

export interface Article {
  id: string
  title_en: string
  title_vi: string | null
  content_en: string
  content_vi: string | null
  summary_vi: string | null
  source_url: string
  source_name: string
  slug: string | null
  thumbnail: string | null
  status: ArticleStatus
  translated_at: string | null
  published_at: string | null
  created_at: string
}

export interface MarketSnapshot {
  id: string
  fear_greed: number
  fear_greed_label: string
  btc_price: number
  eth_price: number
  btc_dominance: number
  total_market_cap: number
  recorded_at: string
}

export interface RSSItem {
  title: string
  content: string
  link: string
  sourceName: string
  thumbnail: string | null
  pubDate: string
}
