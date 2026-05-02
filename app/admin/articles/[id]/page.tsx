import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { translateBody } from '@/lib/translate/google'
import { notFound } from 'next/navigation'
import ArticleEditor from '@/components/ArticleEditor'

export const dynamic = 'force-dynamic'

export default async function ArticleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: article } = await supabase.from('articles').select('*').eq('id', id).single()
  if (!article) notFound()

  if (!article.content_vi?.trim() && article.content_en?.trim()) {
    try {
      const content_vi = await translateBody(article.content_en)
      const admin = createAdminClient()
      await admin.from('articles').update({ content_vi }).eq('id', id)
      article.content_vi = content_vi
    } catch (err) {
      console.error('[admin/articles] translateBody failed', err)
    }
  }

  return <ArticleEditor article={article} />
}
