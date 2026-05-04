import { Article } from '@/lib/types'

async function sendTelegram(text: string, parseMode: 'Markdown' | undefined = 'Markdown'): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) return

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: parseMode }),
  })
}

export async function notifyEditor(article: Article, baseUrl: string): Promise<void> {
  const title = article.title_vi || article.title_en
  const text = `📰 Bài mới cần dịch:\n\n*${title}*\n\nNguồn: ${article.source_name}\n\n[Xem và publish](${baseUrl}/admin/articles/${article.id})`
  await sendTelegram(text)
}

export async function notifyCrawlAlert(message: string): Promise<void> {
  await sendTelegram(`⚠️ Crawler alert\n\n${message}`)
}
