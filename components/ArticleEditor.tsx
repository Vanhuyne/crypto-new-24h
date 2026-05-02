'use client'

import { Article } from '@/lib/types'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ArticleEditor({ article }: { article: Article }) {
  const router = useRouter()
  const [titleVi, setTitleVi] = useState(article.title_vi)
  const [contentVi, setContentVi] = useState(article.content_vi)
  const [loading, setLoading] = useState(false)

  async function handleAction(status: 'published' | 'rejected') {
    setLoading(true)
    await fetch(`/api/admin/articles/${article.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, title_vi: titleVi, content_vi: contentVi }),
    })
    router.push('/admin/articles')
    router.refresh()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Review bài viết</h1>
        <a href="/admin/articles" className="text-sm text-gray-500">← Danh sách</a>
      </div>
      <div className="bg-white rounded border p-4 text-sm text-gray-500 space-y-1">
        <div>Nguồn: <a href={article.source_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{article.source_name}</a></div>
        <div>Dịch lúc: {new Date(article.translated_at).toLocaleString('vi-VN')}</div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Tiêu đề gốc (EN)</label>
          <div className="bg-gray-50 rounded border p-3 text-sm text-gray-600">{article.title_en}</div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Tiêu đề tiếng Việt</label>
          <input className="w-full rounded border p-3 text-sm" value={titleVi}
            onChange={e => setTitleVi(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Nội dung gốc (EN)</label>
          <div className="bg-gray-50 rounded border p-3 text-sm text-gray-600 h-96 overflow-y-auto whitespace-pre-wrap">{article.content_en}</div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Nội dung tiếng Việt</label>
          <textarea className="w-full rounded border p-3 text-sm h-96" value={contentVi}
            onChange={e => setContentVi(e.target.value)} />
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={() => handleAction('published')} disabled={loading}
          className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50">
          Publish
        </button>
        <button onClick={() => handleAction('rejected')} disabled={loading}
          className="px-6 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50">
          Reject
        </button>
      </div>
    </div>
  )
}
