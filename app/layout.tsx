import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'

const inter = Inter({ subsets: ['latin', 'vietnamese'] })

export const metadata: Metadata = {
  title: 'CryptoVN - Tin tức Crypto & Tài chính',
  description: 'Cập nhật tin tức crypto và tài chính thế giới bằng tiếng Việt',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <header className="bg-white border-b sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-6">
            <Link href="/" className="font-bold text-blue-600 text-lg">CryptoVN</Link>
            <nav className="flex gap-4">
              <Link href="/tin-tuc" className="text-sm text-gray-600 hover:text-gray-900">Tin tức</Link>
              <Link href="/thi-truong" className="text-sm text-gray-600 hover:text-gray-900">Thị trường</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t mt-16 py-8 text-center text-sm text-gray-400">
          © 2026 CryptoVN. Tổng hợp tin tức từ các nguồn uy tín quốc tế.
        </footer>
      </body>
    </html>
  )
}
