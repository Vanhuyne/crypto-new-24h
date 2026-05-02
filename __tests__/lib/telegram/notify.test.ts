import { notifyEditor } from '@/lib/telegram/notify'
import { Article } from '@/lib/types'
global.fetch = jest.fn()

const mockArticle: Article = {
  id: 'uuid-123', title_en: 'BTC high', title_vi: 'Bitcoin tăng cao',
  content_en: 'Content', content_vi: 'Nội dung', summary_vi: 'Tóm tắt',
  source_url: 'https://coindesk.com/1', source_name: 'CoinDesk',
  slug: 'bitcoin-tang-cao', thumbnail: null, status: 'pending',
  translated_at: '2026-05-01T10:00:00Z', published_at: null,
  created_at: '2026-05-01T10:00:00Z',
}

describe('notifyEditor', () => {
  beforeEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token'
    process.env.TELEGRAM_CHAT_ID = '12345'
    ;(fetch as jest.Mock).mockClear()
    ;(fetch as jest.Mock).mockResolvedValue({ ok: true })
  })

  it('calls telegram API', async () => {
    await notifyEditor(mockArticle, 'https://mysite.com')
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('test-token/sendMessage'),
      expect.objectContaining({ method: 'POST' })
    )
  })

  it('skips when env vars missing', async () => {
    delete process.env.TELEGRAM_BOT_TOKEN
    delete process.env.TELEGRAM_CHAT_ID
    await notifyEditor(mockArticle, 'https://mysite.com')
    expect(fetch).not.toHaveBeenCalled()
  })
})
