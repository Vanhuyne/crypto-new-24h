/* One-off seed: pick 5 latest pending articles per source, lazy-translate body, publish */
import { config } from 'dotenv'
config({ path: '.env.local' })

import { createClient } from '@supabase/supabase-js'
import { translateBody } from '../lib/translate/google'

const PER_SOURCE = 5
const SOURCES = ['CoinDesk', 'CoinTelegraph', 'Decrypt']

async function main() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  let totalPublished = 0
  let totalChars = 0

  for (const source of SOURCES) {
    const { data: pending } = await supabase
      .from('articles')
      .select('id, title_vi, content_en, content_vi, slug')
      .eq('source_name', source)
      .eq('status', 'pending')
      .order('translated_at', { ascending: false })
      .limit(PER_SOURCE)

    if (!pending?.length) {
      console.log(`[${source}] no pending articles`)
      continue
    }

    for (const a of pending) {
      const t0 = Date.now()
      let content_vi = a.content_vi || ''
      if (!content_vi.trim() && a.content_en?.trim()) {
        content_vi = await translateBody(a.content_en)
        totalChars += a.content_en.length
      }
      await supabase
        .from('articles')
        .update({
          content_vi,
          status: 'published',
          published_at: new Date().toISOString(),
        })
        .eq('id', a.id)
      console.log(`[${source}] ${Date.now() - t0}ms — ${a.title_vi.slice(0, 70)}`)
      totalPublished++
    }
  }

  console.log(`\nDone. Published ${totalPublished} articles. Translated ~${totalChars.toLocaleString()} chars.`)
}

main().catch((e) => { console.error(e); process.exit(1) })
