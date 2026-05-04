import Link from 'next/link'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-6 py-4 flex items-center gap-6">
        <span className="font-bold">Admin</span>
        <Link href="/admin/articles" className="text-sm text-gray-600 hover:text-gray-900">Bài viết</Link>
        <Link href="/admin/market" className="text-sm text-gray-600 hover:text-gray-900">Market</Link>
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-900 ml-auto">← Xem site</Link>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  )
}
