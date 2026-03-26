import { useState, useEffect } from 'react'
import { analyticsAPI, gameAPI, adminAPI } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { SubjectBar, Loader } from '../components/UI'

export default function DashboardPage({ notify }) {
  const { user }              = useAuth()
  const isAdmin               = user?.role === 'ADMIN'
  const [perf,     setPerf]   = useState(null)
  const [sessions, setSess]   = useState([])
  const [students, setStud]   = useState([])
  const [loading,  setLoad]   = useState(true)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoad(true)
    try {
      if (isAdmin) {
        const r = await adminAPI.getStudents()
        setStud(r.data.data || [])
      } else {
        // Fetch both independently so one failure doesn't kill the whole page
        const perfResult = await analyticsAPI.getMyPerf().catch(() => null)
        const sessResult = await gameAPI.getSessions().catch(() => null)
        if (perfResult) setPerf(perfResult.data.data)
        if (sessResult) setSess(sessResult.data.data || [])
      }
    } catch (e) {
      console.error('Dashboard load error:', e)
    } finally { setLoad(false) }
  }

  if (loading) return <Loader text="Loading dashboard..." />
  if (isAdmin) return <AdminDash students={students} />
  return <StudentDash perf={perf} sessions={sessions} user={user} />
}

function StudentDash({ perf, sessions, user }) {
  const totalScore = sessions.reduce((a, s) => a + s.score, 0)
  const avgScore   = sessions.length ? Math.round(totalScore / sessions.length) : 0
  const accuracy   = Math.round(perf?.accuracy ?? 0)

  const stats = [
    { icon: '🎮', label: 'Games Played', value: sessions.length,    c: 'var(--accent)'  },
    { icon: '⭐', label: 'Total Score',  value: totalScore,          c: 'var(--gold)'    },
    { icon: '🎯', label: 'Avg Score',    value: avgScore,             c: 'var(--accent2)' },
    { icon: '📊', label: 'Accuracy',     value: `${accuracy}%`,       c: 'var(--green)'   },
  ]

  // Build weekly chart from sessions
  const weeks   = ['W1','W2','W3','W4','W5']
  const reversed = [...sessions].reverse()
  const chartData = weeks.map((w, i) => ({
    week: w,
    score: reversed.slice(i * 2, i * 2 + 2).reduce((a, s) => a + s.score, 0),
  }))
  const maxChart = Math.max(...chartData.map(c => c.score), 1)

  return (
    <div style={{ animation: 'fadeUp .35s ease' }}>
      <div className="page-header">
        <h1 className="page-title">COMMAND CENTER</h1>
        <p className="page-sub">Welcome back, {user?.name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>

      <div className="stats-grid">
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{ '--c': s.c }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-val">{s.value}</div>
            <div className="stat-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid2 mb24">
        <div className="card">
          <div className="card-title">Subject Accuracy</div>
          {perf?.subjects
            ? Object.entries(perf.subjects).map(([s, v]) => (
                <SubjectBar key={s} subject={s} correct={v.correct} total={v.total} />
              ))
            : <p className="text-muted text-sm">Play games to populate this!</p>
          }
        </div>

        <div className="card">
          <div className="card-title">Weekly Performance</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 130, padding: '0 4px' }}>
            {chartData.map((d, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ width: '100%', height: `${(d.score / maxChart) * 110}px`, background: 'linear-gradient(to top,var(--accent),rgba(0,212,255,.3))', borderRadius: '4px 4px 0 0', minHeight: 4, position: 'relative' }}>
                  {d.score > 0 && <span style={{ position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)', fontSize: 10, color: 'var(--accent)', fontFamily: "'Share Tech Mono',monospace", whiteSpace: 'nowrap' }}>{d.score}</span>}
                </div>
                <span style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: 1 }}>{d.week}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {perf?.weakSubject && perf.weakSubject !== 'N/A' && (
        <div className="weak-alert">
          <div style={{ fontSize: 36, animation: 'float 2.5s ease infinite', flexShrink: 0 }}>⚠️</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--red)', marginBottom: 4 }}>
              Weak Area: {perf.weakSubject}
            </div>
            <div className="text-muted text-sm">
              Accuracy: {Math.round(perf.subjects?.[perf.weakSubject]?.accuracy ?? 0)}% · Practice more in this subject to improve!
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AdminDash({ students }) {
  const totalGames  = students.reduce((a, s) => a + (s.totalGames || 0), 0)
  const avgAcc      = students.length ? Math.round(students.reduce((a, s) => a + (s.accuracy || 0), 0) / students.length) : 0
  const topScore    = students.reduce((a, s) => Math.max(a, s.totalScore || 0), 0)

  return (
    <div style={{ animation: 'fadeUp .35s ease' }}>
      <div className="page-header">
        <h1 className="page-title">ADMIN OVERVIEW</h1>
        <p className="page-sub">Platform-wide statistics</p>
      </div>

      <div className="stats-grid">
        {[
          { icon: '👥', label: 'Students',     value: students.length, c: 'var(--accent)'  },
          { icon: '🎮', label: 'Total Games',  value: totalGames,      c: 'var(--gold)'    },
          { icon: '📊', label: 'Avg Accuracy', value: `${avgAcc}%`,    c: 'var(--green)'   },
          { icon: '🏆', label: 'Top Score',    value: topScore,         c: 'var(--accent2)' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ '--c': s.c }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-val">{s.value}</div>
            <div className="stat-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">Student Overview</div>
        <table className="tbl">
          <thead>
            <tr><th>Student</th><th>Games</th><th>Score</th><th>Accuracy</th><th>Weak Subject</th></tr>
          </thead>
          <tbody>
            {students.slice(0, 10).map(s => (
              <tr key={s.userId}>
                <td>
                  <div className="flex items-center g8">
                    <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{s.name?.[0]}</div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      <div className="text-muted text-xs">@{s.username}</div>
                    </div>
                  </div>
                </td>
                <td className="text-muted">{s.totalGames}</td>
                <td style={{ fontFamily: "'Orbitron',sans-serif", color: 'var(--gold)', fontWeight: 700 }}>{s.totalScore?.toLocaleString()}</td>
                <td>
                  <span style={{ color: s.accuracy >= 75 ? 'var(--green)' : s.accuracy >= 50 ? 'var(--gold)' : 'var(--red)', fontWeight: 700 }}>
                    {Math.round(s.accuracy)}%
                  </span>
                </td>
                <td style={{ color: 'var(--red)', fontSize: 13 }}>{s.weakSubject !== 'N/A' ? `⚠ ${s.weakSubject}` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {students.length === 0 && <p className="text-muted text-center" style={{ padding: '32px 0' }}>No students registered yet</p>}
      </div>
    </div>
  )
}
