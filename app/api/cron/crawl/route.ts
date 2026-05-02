import { NextRequest, NextResponse } from 'next/server'
import { crawlFeeds } from '@/lib/rss/crawler'
import { translateArticle } from '@/lib/translate/google'
import { notifyEditor } from '@/lib/telegram/notify'
import { createAdminClient } from '@/lib/supabase/admin'

export const maxDuration = 60

export async function GET(request: NextRequest) {
  if (request.headers.get('x-cron-secret') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const items = await crawlFeeds()
  let created = 0

  for (const item of items) {
    const { data: existing } = await supabase
      .from('articles').select('id').eq('source_url', item.link).single()
    if (existing) continue

    const translated = await translateArticle(item)

    const { data: article, error } = await supabase
      .from('articles')
      .insert({
        title_en: item.title, title_vi: translated.title_vi,
        content_en: item.content, content_vi: translated.content_vi,
        summary_vi: translated.summary_vi,
        source_url: item.link, source_name: item.sourceName,
        slug: translated.slug, thumbnail: item.thumbnail,
        status: 'pending', translated_at: new Date().toISOString(),
      })
      .select().single()

    if (!error && article) {
      await notifyEditor(article, process.env.NEXT_PUBLIC_SITE_URL ?? '')
      created++
    }
  }

  return NextResponse.json({ success: true, created })
}
