import { createClient } from '@/lib/supabase/server'
import FearGreedWidget from '@/components/FearGreedWidget'
import PriceBanner from '@/components/PriceBanner'
import ArticleCard from '@/components/ArticleCard'
import { Article, MarketSnapshot } from '@/lib/types'

export const revalidate = 300

export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: articles }, { data: snapshots }] = await Promise.all([
    supabase.from('articles').select('*').eq('status', 'published')
      .order('published_at', { ascending: false }).limit(10),
    supabase.from('market_snapshots').select('*')
      .order('recorded_at', { ascending: false }).limit(1),
  ])

  const snapshot = snapshots?.[0] as MarketSnapshot | undefined

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-2xl font-bold">Tin tức Crypto & Tài chính</h1>
      {snapshot && (
        <div className="space-y-4">
          <PriceBanner snapshot={snapshot} />
          <FearGreedWidget snapshot={snapshot} />
        </div>
      )}
      <section>
        <h2 className="text-lg font-semibold mb-4">Tin tức mới nhất</h2>
        <div className="space-y-3">
          {articles?.map((a: Article) => <ArticleCard key={a.id} article={a} />)}
        </div>
        <a href="/tin-tuc" className="block text-center mt-6 text-blue-600 hover:underline text-sm">
          Xem tất cả tin tức →
        </a>
      </section>
    </main>
  )
}
