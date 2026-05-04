import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function AdminArticlesPage() {
  const supabase = await createClient()
  const { data: articles } = await supabase
    .from('articles')
    .select('id, title_en, title_vi, source_name, created_at')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Chờ review ({articles?.length ?? 0})</h1>
      <div className="space-y-2">
        {articles?.map((a) => (
          <Link key={a.id} href={`/admin/articles/${a.id}`}
            className="block bg-white rounded border p-4 hover:border-blue-400 transition">
            <div className="font-medium">{a.title_vi || a.title_en}</div>
            <div className="text-sm text-gray-500 mt-1">
              {a.source_name} · crawl lúc {new Date(a.created_at).toLocaleString('vi-VN')}
            </div>
          </Link>
        ))}
        {!articles?.length && <p className="text-gray-500">Không có bài nào chờ review.</p>}
      </div>
    </div>
  )
}
