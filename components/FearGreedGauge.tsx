'use client'
import { useEffect, useRef } from 'react'

interface Props { value: number; label: string; recordedAt: string }

export default function FearGreedGauge({ value, label, recordedAt }: Props) {
  const fillRef = useRef<SVGPathElement>(null)
  const numRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dashArray = 283
    const offset = dashArray - (value / 100) * dashArray
    setTimeout(() => {
      if (fillRef.current) fillRef.current.style.strokeDashoffset = String(offset)
      if (numRef.current) numRef.current.textContent = String(value)
    }, 200)
  }, [value])

  const color = value <= 25 ? '#ff3d5a' : value <= 45 ? '#ff8c42' : value <= 55 ? '#f5a52a' : value <= 75 ? '#a8e063' : '#00e5b3'

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 16, padding: 32, position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: -60, left: -60, width: 200, height: 200, background: 'radial-gradient(circle, rgba(0,229,179,.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 24 }}>
        Fear &amp; Greed Index / Chỉ số Tâm lý
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
        <div style={{ position: 'relative', width: 200, height: 110 }}>
          <svg viewBox="0 0 200 110" style={{ width: 200, height: 110, overflow: 'visible' }}>
            <defs>
              <linearGradient id="fgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%"   stopColor="#ff3d5a"/>
                <stop offset="25%"  stopColor="#ff8c42"/>
                <stop offset="50%"  stopColor="#f5a52a"/>
                <stop offset="75%"  stopColor="#a8e063"/>
                <stop offset="100%" stopColor="#00e5b3"/>
              </linearGradient>
            </defs>
            <path d="M 20,100 A 80,80 0 0 1 180,100"
              fill="none" stroke="var(--surface-2)" strokeWidth={12} strokeLinecap="round" />
            <path ref={fillRef} d="M 20,100 A 80,80 0 0 1 180,100"
              fill="none" stroke="url(#fgGrad)" strokeWidth={12} strokeLinecap="round"
              strokeDasharray={283} strokeDashoffset={283}
              style={{ transition: 'stroke-dashoffset 1.8s cubic-bezier(.16,1,.3,1)', filter: 'drop-shadow(0 0 8px currentColor)' }}
            />
          </svg>
          <div ref={numRef} style={{
            position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
            fontFamily: 'var(--font-mono)', fontSize: 52, fontWeight: 700,
            lineHeight: 1, color, letterSpacing: '-.04em',
          }}>0</div>
        </div>
      </div>
      <div style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 500, fontStyle: 'italic', color: 'var(--text-mid)', letterSpacing: '.02em', marginBottom: 20 }}>
        {label}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '.06em', textTransform: 'uppercase' }}>
        <span style={{ color: 'var(--negative)' }}>😱 CỰC SỢ HÃI</span>
        <span style={{ color: 'var(--positive)' }}>THAM LÀM 🤑</span>
      </div>
      <div style={{ textAlign: 'center', marginTop: 12, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}>
        {new Date(recordedAt).toLocaleString('vi-VN')}
      </div>
    </div>
  )
}
