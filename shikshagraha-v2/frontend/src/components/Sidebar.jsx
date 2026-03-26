import { useAuth } from '../context/AuthContext'

const STUDENT_NAV = [
  { id: 'dashboard',   icon: '📊', label: 'Dashboard' },
  { id: 'game',        icon: '🎮', label: 'Play Game' },
  { id: 'analytics',   icon: '📈', label: 'Analytics' },
  { id: 'leaderboard', icon: '🏆', label: 'Leaderboard' },
  { id: 'profile',     icon: '👤', label: 'Profile' },
]

const ADMIN_NAV = [
  { id: 'dashboard',   icon: '📊', label: 'Dashboard' },
  { id: 'questions',   icon: '❓', label: 'Question Bank' },
  { id: 'students',    icon: '👥', label: 'Students' },
  { id: 'leaderboard', icon: '🏆', label: 'Leaderboard' },
]

export default function Sidebar({ page, setPage, onLogout }) {
  const { user } = useAuth()
  const nav      = user?.role === 'ADMIN' ? ADMIN_NAV : STUDENT_NAV

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-emoji">🎮</span>
        <div className="logo-title">SHIKSHAGRAHA</div>
        <div className="logo-sub">Battle Learning v2.0</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-label">Navigation</div>
        {nav.map((item, i) => (
          <div
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="user-pill">
          <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div style={{ minWidth: 0 }}>
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm w-full" onClick={onLogout}>
          🚪 Logout
        </button>
      </div>
    </aside>
  )
}
