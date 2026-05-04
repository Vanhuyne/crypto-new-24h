import { Article } from '@/lib/types'
import Link from 'next/link'
import Image from 'next/image'

export default function ArticleCard({ article }: { article: Article }) {
  const href = `/tin-tuc/${article.slug ?? ''}`
  const title = article.title_vi ?? 'Bai viet'
  const summary = article.summary_vi ?? ''
  const publishedAt = article.published_at ?? article.created_at

  return (
    <Link href={href}
      className="flex gap-4 bg-white rounded-xl border p-4 hover:border-blue-400 transition">
      {article.thumbnail && (
        <div className="flex-shrink-0 relative w-24 h-16 rounded overflow-hidden">
          <Image src={article.thumbnail} alt={title} fill className="object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold line-clamp-2">{title}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{summary}</p>
        <div className="text-xs text-gray-400 mt-2">
          {article.source_name} · {new Date(publishedAt).toLocaleDateString('vi-VN')}
        </div>
      </div>
    </Link>
  )
}
