import type { Metadata } from 'next'
import { Cormorant_Garamond, Space_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import Link from 'next/link'
import NavClock from '@/components/NavClock'
import ThemeToggle from '@/components/ThemeToggle'
import TickerBar from '@/components/TickerBar'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-mono',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'CryptoVN — Tin tức Crypto & Tài chính',
  description: 'Cập nhật tin tức crypto và tài chính thế giới bằng tiếng Việt',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      data-theme="dark"
      suppressHydrationWarning
      className={`${cormorant.variable} ${spaceMono.variable} ${jakarta.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            var t = localStorage.getItem('theme') || 'dark';
            document.documentElement.setAttribute('data-theme', t);
          } catch(e) {}
        ` }} />
      </head>
      <body>
        {/* Ticker bar */}
        <TickerBar />

        {/* Navigation */}
        <nav style={{
          position: 'sticky', top: 0, zIndex: 20,
          background: 'var(--nav-bg)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border)',
          padding: '0 32px', height: 60,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Link href="/" style={{
            fontFamily: 'var(--font-display)',
            fontSize: 24, fontWeight: 600,
            letterSpacing: '-.02em',
            color: 'var(--text)', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: 'var(--accent)',
              boxShadow: '0 0 12px var(--accent)',
              animation: 'pulse 2s ease-in-out infinite',
              display: 'inline-block',
            }} />
            CryptoVN
          </Link>

          <ul style={{ display: 'flex', alignItems: 'center', gap: 4, listStyle: 'none' }}>
            {[
              { href: '/', label: 'Trang chủ' },
              { href: '/tin-tuc', label: 'Tin tức' },
              { href: '/thi-truong', label: 'Thị trường' },
            ].map(({ href, label }) => (
              <li key={href}>
                <Link href={href} style={{
                  color: 'var(--text-mid)', textDecoration: 'none',
                  fontSize: 13, fontWeight: 500, letterSpacing: '.02em',
                  padding: '6px 14px', borderRadius: 6,
                  display: 'block',
                }}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <NavClock />
            <ThemeToggle />
          </div>
        </nav>

        {/* Main content */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          {children}
        </div>

        {/* Footer */}
        <footer style={{
          position: 'relative', zIndex: 1,
          borderTop: '1px solid var(--border)',
          padding: 32, textAlign: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: 11, letterSpacing: '.06em',
          color: 'var(--text-muted)',
        }}>
          © 2026 <span style={{ color: 'var(--accent)' }}>CryptoVN</span>. Tổng hợp tin tức từ các nguồn uy tín quốc tế.
        </footer>
      </body>
    </html>
  )
}
