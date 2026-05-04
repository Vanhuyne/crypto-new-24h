'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/admin/articles` },
    })
    setLoading(false)
    if (error) setError(error.message)
    else setSent(true)
  }

  return (
    <main style={{
      minHeight: 'calc(100vh - 132px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '48px 32px',
    }}>
      <div className="anim anim-1" style={{
        width: '100%', maxWidth: 400,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16, padding: '36px 32px',
        boxShadow: 'var(--shadow-card)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          background: 'linear-gradient(90deg, transparent, var(--accent), transparent)',
        }} />

        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.2em',
          textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 12,
        }}>
          Khu vực Admin
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 600,
          letterSpacing: '-.02em', color: 'var(--text)', marginBottom: 8,
        }}>
          Đăng nhập
        </h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 28 }}>
          Nhập email được phép truy cập, link đăng nhập sẽ được gửi qua hộp thư.
        </p>

        {sent ? (
          <div style={{
            padding: '16px 18px', borderRadius: 8,
            background: 'var(--accent-dim)', border: '1px solid rgba(0,229,179,.25)',
            color: 'var(--accent)', fontSize: 13, lineHeight: 1.55,
          }}>
            ✓ Đã gửi magic link đến <strong>{email}</strong>. Hãy kiểm tra hộp thư.
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label style={{
              fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.14em',
              textTransform: 'uppercase', color: 'var(--text-muted)',
            }}>
              Email
            </label>
            <input
              type="email" value={email} required autoFocus disabled={loading}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              style={{
                width: '100%', padding: '12px 14px',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 8, color: 'var(--text)',
                fontFamily: 'var(--font-mono)', fontSize: 14,
                outline: 'none',
              }}
            />

            {error && (
              <div style={{
                padding: '10px 14px', borderRadius: 6,
                background: 'rgba(255,61,90,.08)', border: '1px solid rgba(255,61,90,.25)',
                color: 'var(--negative)', fontSize: 12,
              }}>
                {error}
              </div>
            )}

            <button
              type="submit" disabled={loading || !email}
              style={{
                width: '100%', padding: '13px 18px',
                background: loading ? 'var(--surface-2)' : 'var(--accent)',
                color: loading ? 'var(--text-muted)' : '#04141d',
                border: 'none', borderRadius: 8,
                fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
                letterSpacing: '.12em', textTransform: 'uppercase',
                cursor: loading || !email ? 'not-allowed' : 'pointer',
                opacity: !email ? 0.55 : 1,
                marginTop: 6,
                transition: 'all .2s',
              }}
            >
              {loading ? 'Đang gửi…' : 'Gửi magic link →'}
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
