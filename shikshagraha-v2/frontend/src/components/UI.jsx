// ── Notification Stack ────────────────────────────────────────────────────────
export function NotifStack({ notifs }) {
  if (!notifs.length) return null
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warn: '⚠️' }
  return (
    <div className="notif-stack">
      {notifs.map(n => (
        <div key={n.id} className={`notif notif-${n.type}`}>
          <span>{icons[n.type]}</span><span>{n.msg}</span>
        </div>
      ))}
    </div>
  )
}

// ── Loader ────────────────────────────────────────────────────────────────────
export function Loader({ text = 'Loading...' }) {
  return (
    <div className="loading-wrap">
      <div className="loader" />
      <span style={{ letterSpacing: 2 }}>{text}</span>
    </div>
  )
}

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ name, size = '' }) {
  return <div className={`avatar ${size}`}>{name?.[0]?.toUpperCase() || '?'}</div>
}

// ── Badges ────────────────────────────────────────────────────────────────────
const SUBJ_CLS = { Mathematics: 'badge-math', Physics: 'badge-physics', Chemistry: 'badge-chem', Biology: 'badge-bio' }
const DIFF_CLS = { EASY: 'badge-easy', MEDIUM: 'badge-medium', HARD: 'badge-hard', Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' }

export function SubjectBadge({ subject }) {
  return <span className={`badge ${SUBJ_CLS[subject] || 'badge-student'}`}>{subject}</span>
}
export function DiffBadge({ diff }) {
  return <span className={`badge ${DIFF_CLS[diff] || 'badge-easy'}`}>{diff}</span>
}

// ── Subject bar ───────────────────────────────────────────────────────────────
const COLORS = { Mathematics: '#f59e0b', Physics: '#06b6d4', Chemistry: '#10b981', Biology: '#f43f5e' }
const ICONS  = { Mathematics: '📐', Physics: '⚛️', Chemistry: '🧪', Biology: '🧬' }

export function SubjectBar({ subject, correct, total }) {
  const pct   = total ? Math.round((correct / total) * 100) : 0
  const color = COLORS[subject] || 'var(--accent)'
  return (
    <div className="mb16">
      <div className="flex justify-between items-center mb8">
        <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>{ICONS[subject]}</span>{subject}
        </span>
        <span style={{ fontFamily: "'Share Tech Mono',monospace", color, fontWeight: 700 }}>{pct}%</span>
      </div>
      <div className="bar-track">
        <div className="bar-fill" style={{ '--w': `${pct}%`, '--c': color }} />
      </div>
    </div>
  )
}

// ── Confirm Modal ─────────────────────────────────────────────────────────────
export function ConfirmModal({ title, msg, onConfirm, onCancel }) {
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <div className="modal-hdr">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: 15, marginBottom: 8 }}>{msg}</p>
        <div className="modal-ftr">
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  )
}

export { COLORS as SUBJ_COLORS, ICONS as SUBJ_ICONS }
