import { JSDOM } from 'jsdom'
import { Readability } from '@mozilla/readability'
import { retry } from '@/lib/utils/retry'

const FETCH_TIMEOUT_MS = 10_000
const UA = 'Mozilla/5.0 (compatible; CryptoVN/1.0; +https://cryptovn.example)'

export async function extractArticleBody(url: string): Promise<string | null> {
  try {
    const res = await retry(
      () =>
        fetch(url, {
          headers: { 'User-Agent': UA, Accept: 'text/html' },
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
          redirect: 'follow',
        }),
      { attempts: 3, baseDelayMs: 500, maxDelayMs: 4000 },
    )
    if (!res.ok) return null
    const html = await res.text()
    const dom = new JSDOM(html, { url })
    const reader = new Readability(dom.window.document)
    const parsed = reader.parse()
    if (!parsed) return null

    const text = (parsed.textContent ?? '').replace(/ /g, ' ').replace(/[ \t]+/g, ' ').trim()
    if (!text || text.length < 200) return null

    return text
      .split(/\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0)
      .join('\n\n')
  } catch {
    return null
  }
}
