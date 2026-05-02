export type ArticleStatus = 'pending' | 'published' | 'rejected'

export interface Article {
  id: string
  title_en: string
  title_vi: string
  content_en: string
  content_vi: string
  summary_vi: string
  source_url: string
  source_name: string
  slug: string
  thumbnail: string | null
  status: ArticleStatus
  translated_at: string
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
