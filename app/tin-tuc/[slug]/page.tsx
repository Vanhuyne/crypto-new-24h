import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('articles')
    .select('title_vi, summary_vi').eq('slug', slug).single()
  if (!data) return {}
  return { title: data.title_vi, description: data.summary_vi }
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: article } = await supabase
    .from('articles').select('*')
    .eq('slug', slug).eq('status', 'published').single()
  if (!article) notFound()

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <div className="text-sm text-gray-500 mb-4">
        {article.source_name} · {new Date(article.published_at).toLocaleDateString('vi-VN')}
      </div>
      <h1 className="text-3xl font-bold mb-4">{article.title_vi}</h1>
      {article.thumbnail && (
        <div className="relative w-full h-64 rounded-xl overflow-hidden mb-6">
          <Image src={article.thumbnail} alt={article.title_vi} fill className="object-cover" />
        </div>
      )}
      <div className="prose prose-gray max-w-none">
        {article.content_vi.split('\n').filter(Boolean).map((p: string, i: number) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <div className="mt-8 pt-4 border-t">
        <a href={article.source_url} target="_blank" rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline">
          Xem bài gốc tiếng Anh →
        </a>
      </div>
    </main>
  )
}
