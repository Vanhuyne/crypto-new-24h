import { RSSItem } from '@/lib/types'
import { slugify } from '@/lib/utils/slugify'

const API_URL = 'https://translation.googleapis.com/language/translate/v2'

export async function translateText(text: string, target = 'vi'): Promise<string> {
  const res = await fetch(`${API_URL}?key=${process.env.GOOGLE_TRANSLATE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ q: text, source: 'en', target, format: 'text' }),
  })
  if (!res.ok) throw new Error(`Google Translate error: ${res.status}`)
  const data = await res.json()
  return data.data.translations[0].translatedText as string
}

export async function translateArticle(item: RSSItem): Promise<{
  title_vi: string
  content_vi: string
  summary_vi: string
  slug: string
}> {
  const [title_vi, content_vi] = await Promise.all([
    translateText(item.title),
    translateText(item.content),
  ])
  const summary_vi = content_vi.split('. ').slice(0, 5).join('. ').trimEnd() + '.'
  const slug = `${slugify(title_vi)}-${Date.now()}`
  return { title_vi, content_vi, summary_vi, slug }
}
