'use client'
import { useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    const dark = saved ? saved === 'dark' : true
    setIsDark(dark)
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [])

  function toggle() {
    const next = !isDark
    setIsDark(next)
    const theme = next ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }

  return (
    <label className="theme-toggle" title="Chuyển chế độ sáng/tối" style={{
      position: 'relative', width: 52, height: 28, cursor: 'pointer', flexShrink: 0, display: 'inline-block'
    }}>
      <input type="checkbox" checked={!isDark} onChange={toggle} style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }} />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        display: 'flex', alignItems: 'center', padding: '0 4px', justifyContent: 'space-between',
      }}>
        <span style={{ fontSize: 12, lineHeight: 1, userSelect: 'none', zIndex: 1 }}>🌙</span>
        <span style={{ fontSize: 12, lineHeight: 1, userSelect: 'none', zIndex: 1 }}>☀️</span>
      </div>
      <div style={{
        position: 'absolute', top: 3, left: 3,
        width: 20, height: 20, borderRadius: '50%',
        background: 'var(--accent)',
        boxShadow: '0 0 8px var(--accent)',
        transition: 'transform .35s cubic-bezier(.4,0,.2,1)',
        transform: isDark ? 'translateX(0)' : 'translateX(24px)',
      }} />
    </label>
  )
}
