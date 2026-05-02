import { createClient } from '@/lib/supabase/server'
import ArticleCard from '@/components/ArticleCard'
import { Article } from '@/lib/types'

export const revalidate = 300
const PAGE_SIZE = 20

export default async function NewsListPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams
  const page = parseInt(pageParam ?? '1', 10)
  const from = (page - 1) * PAGE_SIZE

  const supabase = await createClient()
  const { data: articles, count } = await supabase
    .from('articles').select('*', { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(from, from + PAGE_SIZE - 1)

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE)

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Tất cả tin tức</h1>
      <div className="space-y-3">
        {articles?.map((a: Article) => <ArticleCard key={a.id} article={a} />)}
      </div>
      {totalPages > 1 && (
        <div className="flex gap-2 mt-8 justify-center items-center">
          {page > 1 && <a href={`/tin-tuc?page=${page - 1}`} className="px-4 py-2 bg-white border rounded hover:border-blue-400">← Trước</a>}
          <span className="text-sm text-gray-500">Trang {page}/{totalPages}</span>
          {page < totalPages && <a href={`/tin-tuc?page=${page + 1}`} className="px-4 py-2 bg-white border rounded hover:border-blue-400">Sau →</a>}
        </div>
      )}
    </main>
  )
}
