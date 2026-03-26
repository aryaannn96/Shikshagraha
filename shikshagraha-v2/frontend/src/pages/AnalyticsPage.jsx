import { useState, useEffect } from 'react'
import { analyticsAPI, gameAPI } from '../api/client'
import { SubjectBar, Loader } from '../components/UI'

const COLORS = { Mathematics: '#f59e0b', Physics: '#06b6d4', Chemistry: '#10b981', Biology: '#f43f5e' }

export default function AnalyticsPage({ notify }) {
  const [perf,    setPerf]   = useState(null)
  const [sess,    setSess]   = useState([])
  const [loading, setLoad]   = useState(true)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoad(true)
    try {
      const perfResult = await analyticsAPI.getMyPerf().catch(() => null)
      const sessResult = await gameAPI.getSessions().catch(() => null)
      if (perfResult) setPerf(perfResult.data.data)
      if (sessResult) setSess(sessResult.data.data || [])
    } catch (e) { console.error('Analytics load error:', e) }
    finally { setLoad(false) }
  }

  if (loading) return <Loader text="Crunching your data..." />

  const totalQ = Object.values(perf?.subjects || {}).reduce((a, v) => a + v.total, 0)

  return (
    <div style={{ animation: 'fadeUp .35s ease' }}>
      <div className="page-header">
        <h1 className="page-title">ANALYTICS HUB</h1>
        <p className="page-sub">Deep dive into your performance metrics</p>
      </div>

      <div className="stats-grid mb24">
        {[
          { icon: '🎮', label: 'Games',       value: perf?.totalGames  || 0,      c: 'var(--accent)'  },
          { icon: '⭐', label: 'Total Score', value: perf?.totalScore  || 0,      c: 'var(--gold)'    },
          { icon: '🏆', label: 'Best Score',  value: perf?.bestScore   || 0,      c: 'var(--accent2)' },
          { icon: '🔥', label: 'Best Streak', value: `×${perf?.bestStreak || 0}`, c: 'var(--green)'   },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ '--c': s.c }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-val">{s.value}</div>
            <div className="stat-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid2 mb24">
        <div className="card">
          <div className="card-title">Subject Performance</div>
          {perf?.subjects
            ? Object.entries(perf.subjects).map(([s, v]) => (
                <div key={s} className="mb24">
                  <SubjectBar subject={s} correct={v.correct} total={v.total} />
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: -12 }}>
                    {v.correct} correct / {v.total} attempted
                  </div>
                </div>
              ))
            : <p className="text-muted">Play games to see data!</p>
          }
        </div>

        <div className="card">
          <div className="card-title">Questions by Subject</div>
          {perf?.subjects
            ? Object.entries(perf.subjects).map(([subj, v]) => {
                const pct   = totalQ ? Math.round((v.total / totalQ) * 100) : 0
                const color = COLORS[subj]
                const icon  = { Mathematics: '📐', Physics: '⚛️', Chemistry: '🧪', Biology: '🧬' }[subj]
                return (
                  <div key={subj} className="flex items-center g12 mb16">
                    <span style={{ fontSize: 18, width: 26 }}>{icon}</span>
                    <div style={{ flex: 1 }}>
                      <div className="flex justify-between mb4 text-sm">
                        <span>{subj}</span>
                        <span className="text-muted">{v.total} q</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ '--w': `${pct}%`, '--c': color }} />
                      </div>
                    </div>
                    <span style={{ fontFamily: "'Share Tech Mono',monospace", fontSize: 11, color: 'var(--text3)', width: 32, textAlign: 'right' }}>{pct}%</span>
                  </div>
                )
              })
            : <p className="text-muted">No data yet</p>
          }
        </div>
      </div>

      <div className="card">
        <div className="card-title">Session History</div>
        {sess.length === 0
          ? <p className="text-muted text-center" style={{ padding: '32px 0' }}>No sessions yet — play your first game!</p>
          : (
            <table className="tbl">
              <thead>
                <tr><th>#</th><th>Subject</th><th>Score</th><th>Accuracy</th><th>Correct/Wrong</th><th>Streak</th><th>Date</th></tr>
              </thead>
              <tbody>
                {[...sess].reverse().slice(0, 15).map((s, i) => (
                  <tr key={s.sessionId}>
                    <td className="mono text-muted" style={{ fontSize: 12 }}>{i + 1}</td>
                    <td style={{ fontSize: 13 }}>{s.subject}</td>
                    <td style={{ fontFamily: "'Orbitron',sans-serif", color: 'var(--gold)', fontWeight: 700 }}>{s.score}</td>
                    <td>
                      <span style={{ color: s.accuracy >= 75 ? 'var(--green)' : s.accuracy >= 50 ? 'var(--gold)' : 'var(--red)', fontWeight: 700 }}>
                        {Math.round(s.accuracy)}%
                      </span>
                    </td>
                    <td style={{ fontSize: 13 }}>
                      <span className="text-green">{s.correctAnswers}✓</span>
                      {' / '}
                      <span className="text-red">{s.wrongAnswers}✗</span>
                    </td>
                    <td>{s.maxStreak > 0 && <span style={{ color: 'var(--accent2)' }}>🔥×{s.maxStreak}</span>}</td>
                    <td style={{ color: 'var(--text3)', fontSize: 12 }}>{new Date(s.date).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>
    </div>
  )
}
