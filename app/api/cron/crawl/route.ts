import { NextRequest, NextResponse } from 'next/server'
import { crawlFeeds } from '@/lib/rss/crawler'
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

  for (const item of items) {
    const { data: existing } = await supabase
      .from('articles').select('id').eq('source_url', item.link).single()
    if (existing) {
      dupSkipped++
      continue
    }

    const { data: article, error } = await supabase
      .from('articles')
      .insert({
        title_en: item.title,
        title_vi: null,
        content_en: item.content,
        content_vi: null,
        summary_vi: null,
        source_url: item.link,
        source_name: item.sourceName,
        slug: null,
        thumbnail: item.thumbnail,
        status: 'pending',
        translated_at: null,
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
    created,
  }
  console.log('[crawl] stats', JSON.stringify(summary))

  const failureRatio = stats.itemsConsidered > 0
    ? stats.extractFailed / stats.itemsConsidered
    : 0
  if (stats.feedsFailed > 0 || failureRatio > 0.3) {
    const lines = [
      `Feeds: ${stats.feedsAttempted - stats.feedsFailed}/${stats.feedsAttempted} ok`,
      stats.failedFeeds.length ? `Failed: ${stats.failedFeeds.join(', ')}` : null,
      `Items: ${stats.itemsConsidered}, extractFailed: ${stats.extractFailed}`,
      `Created: ${created}, dupSkipped: ${dupSkipped}`,
    ].filter(Boolean).join('\n')
    await notifyCrawlAlert(lines)
  }

  return NextResponse.json({ success: true, ...summary })
}
