'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/admin` },
    })
    setSent(true)
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-xl border p-8 w-full max-w-sm">
        <h1 className="text-xl font-bold mb-6">Đăng nhập Admin</h1>
        {sent ? (
          <p className="text-green-600 text-sm">Kiểm tra email để đăng nhập.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email" value={email} required
              onChange={e => setEmail(e.target.value)}
              placeholder="Email của bạn"
              className="w-full rounded border p-3 text-sm"
            />
            <button type="submit"
              className="w-full bg-blue-600 text-white rounded py-3 text-sm font-medium hover:bg-blue-700">
              Gửi magic link
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
