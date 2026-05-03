import { NextRequest, NextResponse } from 'next/server'
import { crawlFeeds } from '@/lib/rss/crawler'
import { translateArticleMeta } from '@/lib/translate/google'
import { notifyEditor, notifyCrawlAlert } from '@/lib/telegram/notify'
import { createAdminClient } from '@/lib/supabase/admin'

export const maxDuration = 300

export async function GET(request: NextRequest) {
  if (request.headers.get('x-cron-secret') !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const { items, stats } = await crawlFeeds()
  let created = 0
  let dupSkipped = 0
  let translateFailed = 0

  for (const item of items) {
    const { data: existing } = await supabase
      .from('articles').select('id').eq('source_url', item.link).single()
    if (existing) {
      dupSkipped++
      continue
    }

    let meta: Awaited<ReturnType<typeof translateArticleMeta>>
    try {
      meta = await translateArticleMeta(item)
    } catch {
      translateFailed++
      continue
    }

    const { data: article, error } = await supabase
      .from('articles')
      .insert({
        title_en: item.title, title_vi: meta.title_vi,
        content_en: item.content, content_vi: '',
        summary_vi: meta.summary_vi,
        source_url: item.link, source_name: item.sourceName,
        slug: meta.slug, thumbnail: item.thumbnail,
        status: 'pending', translated_at: new Date().toISOString(),
      })
      .select().single()

    if (!error && article) {
      await notifyEditor(article, process.env.NEXT_PUBLIC_SITE_URL ?? '')
      created++
    }
  }

  const summary = {
    ...stats,
    dupSkipped,
    translateFailed,
    created,
  }
  console.log('[crawl] stats', JSON.stringify(summary))

  const failureRatio = stats.itemsConsidered > 0
    ? (stats.extractFailed + translateFailed) / stats.itemsConsidered
    : 0
  if (stats.feedsFailed > 0 || failureRatio > 0.3) {
    const lines = [
      `Feeds: ${stats.feedsAttempted - stats.feedsFailed}/${stats.feedsAttempted} ok`,
      stats.failedFeeds.length ? `Failed: ${stats.failedFeeds.join(', ')}` : null,
      `Items: ${stats.itemsConsidered}, extractFailed: ${stats.extractFailed}, translateFailed: ${translateFailed}`,
      `Created: ${created}, dupSkipped: ${dupSkipped}`,
    ].filter(Boolean).join('\n')
    await notifyCrawlAlert(lines)
  }

  return NextResponse.json({ success: true, ...summary })
}
