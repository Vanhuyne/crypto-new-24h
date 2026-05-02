interface Props {
  icon: string
  label: string
  value: string
  sub: string
  delay?: string
}

export default function StatCard({ icon, label, value, sub, delay = '0s' }: Props) {
  return (
    <div className="anim" style={{
      animationDelay: delay,
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 12, padding: '20px 24px',
      position: 'relative', overflow: 'hidden',
      transition: 'all .25s', cursor: 'default',
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, var(--accent), transparent)', opacity: 0 }} className="stat-top-line" />
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.14em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>
        {icon} {label}
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--text)', letterSpacing: '-.03em', lineHeight: 1, marginBottom: 6 }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
        {sub}
      </div>
    </div>
  )
}
