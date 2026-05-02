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

const SUMMARY_SOURCE_CHARS = 800

function buildSummarySource(content: string): string {
  const trimmed = content.trim()
  if (trimmed.length <= SUMMARY_SOURCE_CHARS) return trimmed
  const slice = trimmed.slice(0, SUMMARY_SOURCE_CHARS)
  const lastDot = slice.lastIndexOf('. ')
  return lastDot > 200 ? slice.slice(0, lastDot + 1) : slice
}

export async function translateArticleMeta(item: RSSItem): Promise<{
  title_vi: string
  summary_vi: string
  slug: string
}> {
  const summarySource = buildSummarySource(item.content)
  const [title_vi, summary_translated] = await Promise.all([
    translateText(item.title),
    translateText(summarySource),
  ])
  const summary_vi = summary_translated.split('. ').slice(0, 5).join('. ').trimEnd().replace(/\.?$/, '.')
  const slug = `${slugify(title_vi)}-${Date.now()}`
  return { title_vi, summary_vi, slug }
}

const TRANSLATE_CHUNK_CHARS = 4500

function chunkText(text: string): string[] {
  if (text.length <= TRANSLATE_CHUNK_CHARS) return [text]
  const chunks: string[] = []
  const paragraphs = text.split('\n\n')
  let current = ''
  for (const p of paragraphs) {
    if ((current + '\n\n' + p).length > TRANSLATE_CHUNK_CHARS && current) {
      chunks.push(current)
      current = p
    } else {
      current = current ? `${current}\n\n${p}` : p
    }
  }
  if (current) chunks.push(current)
  return chunks
}

export async function translateBody(content_en: string): Promise<string> {
  if (!content_en.trim()) return ''
  const chunks = chunkText(content_en)
  const translated = await Promise.all(chunks.map((c) => translateText(c)))
  return translated.join('\n\n')
}
