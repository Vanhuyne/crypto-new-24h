import { Article } from '@/lib/types'
import Link from 'next/link'
import Image from 'next/image'

export default function ArticleCard({ article }: { article: Article }) {
  return (
    <Link href={`/tin-tuc/${article.slug}`}
      className="flex gap-4 bg-white rounded-xl border p-4 hover:border-blue-400 transition">
      {article.thumbnail && (
        <div className="flex-shrink-0 relative w-24 h-16 rounded overflow-hidden">
          <Image src={article.thumbnail} alt={article.title_vi} fill className="object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold line-clamp-2">{article.title_vi}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{article.summary_vi}</p>
        <div className="text-xs text-gray-400 mt-2">
          {article.source_name} · {new Date(article.published_at!).toLocaleDateString('vi-VN')}
        </div>
      </div>
    </Link>
  )
}
