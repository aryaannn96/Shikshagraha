// ─── LeaderboardPage ──────────────────────────────────────────────────────────
import { useState, useEffect } from 'react'
import { gameAPI, adminAPI } from '../api/client'
import { analyticsAPI } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { SubjectBar, ConfirmModal, SubjectBadge, DiffBadge, Loader } from '../components/UI'

const MEDALS = ['🥇', '🥈', '🥉']

export function LeaderboardPage({ notify }) {
  const { user }              = useAuth()
  const isAdmin               = user?.role === 'ADMIN'
  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])
  const load = async () => {
    setLoading(true)
    try {
      const res = await (isAdmin ? adminAPI.getLeaderboard() : gameAPI.getLeaderboard())
      setData(res.data.data || [])
    } catch { notify('Failed to load leaderboard', 'error') }
    finally { setLoading(false) }
  }

  if (loading) return <Loader text="Loading leaderboard..." />

  return (
    <div style={{ animation: 'fadeUp .35s ease' }}>
      <div className="page-header">
        <h1 className="page-title">🏆 LEADERBOARD</h1>
        <p className="page-sub">Global rankings · All time</p>
      </div>

      {data.length === 0
        ? (
          <div className="card text-center" style={{ padding: '60px 24px' }}>
            <div style={{ fontSize: 64, marginBottom: 14 }}>🏆</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No rankings yet</div>
            <div className="text-muted">Be the first to play!</div>
          </div>
        )
        : (
          <div style={{ maxWidth: 660 }}>
            {/* Top 3 podium */}
            {data.length >= 3 && (
              <div className="flex g12 mb24" style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                {[data[1], data[0], data[2]].map((e, i) => {
                  if (!e) return null
                  const isFirst = i === 1
                  return (
                    <div key={e.userId} style={{ flex: 1, textAlign: 'center', padding: '18px 10px', background: 'var(--bg2)', border: `1px solid ${isFirst ? 'var(--gold)' : 'var(--border)'}`, borderRadius: 'var(--rl)', marginBottom: isFirst ? 0 : 22, boxShadow: isFirst ? '0 0 28px rgba(255,215,0,.18)' : 'none' }}>
                      <div style={{ fontSize: isFirst ? 38 : 26, marginBottom: 7 }}>{MEDALS[[1, 0, 2][i]]}</div>
                      <div className="avatar" style={{ margin: '0 auto 9px', width: isFirst ? 46 : 34, height: isFirst ? 46 : 34, fontSize: isFirst ? 17 : 12 }}>{e.name?.[0]}</div>
                      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3 }}>{e.name}</div>
                      <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: isFirst ? 18 : 14, fontWeight: 700, color: 'var(--gold)' }}>
                        {e.totalScore?.toLocaleString()}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {data.map((entry, i) => (
              <div key={entry.userId} className={`lb-item ${i < 3 ? 'top3' : ''}`}
                style={{ animationDelay: `${i * 0.04}s`, animation: 'fadeLeft .3s ease backwards' }}>
                <div className="lb-rank" style={{ color: i === 0 ? 'var(--gold)' : i === 1 ? '#c0c0c0' : i === 2 ? '#cd7f32' : 'var(--text3)' }}>
                  {i < 3 ? MEDALS[i] : `#${i + 1}`}
                </div>
                <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>{entry.name?.[0]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: entry.name === user?.name ? 'var(--accent)' : 'var(--text)' }}>
                    {entry.name}
                    {entry.name === user?.name && <span style={{ fontSize: 10, color: 'var(--accent2)', marginLeft: 8 }}>◄ YOU</span>}
                  </div>
                  <div className="lb-meta">{entry.gamesPlayed} games · {Math.round(entry.accuracy || 0)}% acc</div>
                </div>
                <div className="lb-score">{entry.totalScore?.toLocaleString()}</div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  )
}

// ─── ProfilePage ──────────────────────────────────────────────────────────────
const ACHIEVEMENTS = [
  { icon: '🎮', name: 'First Game',    desc: 'Complete first game',          check: (p, s) => s.length >= 1 },
  { icon: '🔥', name: 'On Fire',       desc: 'Achieve 5× streak',            check: (p, s) => s.some(g => g.maxStreak >= 5) },
  { icon: '💯', name: 'Perfect',       desc: 'Score 100% accuracy',          check: (p, s) => s.some(g => g.accuracy === 100) },
  { icon: '⚡', name: 'High Scorer',   desc: 'Score 200+ in one game',       check: (p, s) => s.some(g => g.score >= 200) },
  { icon: '📚', name: 'Scholar',       desc: 'Complete 10 games',            check: (p, s) => s.length >= 10 },
  { icon: '🏆', name: 'Champion',      desc: 'Reach Level 5',                check: (p, s) => Math.floor((p?.totalScore || 0) / 500) + 1 >= 5 },
  { icon: '🧪', name: 'Chemist',       desc: '80%+ accuracy in Chemistry',   check: (p, s) => (p?.subjects?.Chemistry?.accuracy || 0) >= 80 },
  { icon: '📐', name: 'Mathematician', desc: '80%+ accuracy in Mathematics', check: (p, s) => (p?.subjects?.Mathematics?.accuracy || 0) >= 80 },
  { icon: '⚛️', name: 'Physicist',     desc: '80%+ accuracy in Physics',     check: (p, s) => (p?.subjects?.Physics?.accuracy || 0) >= 80 },
  { icon: '🧬', name: 'Biologist',     desc: '80%+ accuracy in Biology',     check: (p, s) => (p?.subjects?.Biology?.accuracy || 0) >= 80 },
  { icon: '🎯', name: 'Consistent',    desc: 'Play 5 games',                 check: (p, s) => s.length >= 5 },
  { icon: '🌟', name: 'Legend',        desc: 'Total score over 1000',        check: (p, s) => (p?.totalScore || 0) >= 1000 },
]

export function ProfilePage({ notify }) {
  const { user }             = useAuth()
  const [perf, setPerf]      = useState(null)
  const [sess, setSess]      = useState([])
  const [loading, setLoad]   = useState(true)

  useEffect(() => { load() }, [])
  const load = async () => {
    setLoad(true)
    try {
      const [pr, sr] = await Promise.all([analyticsAPI.getMyPerf(), gameAPI.getSessions()])
      setPerf(pr.data.data); setSess(sr.data.data || [])
    } catch { notify('Failed to load profile', 'error') }
    finally { setLoad(false) }
  }

  if (loading) return <Loader text="Loading profile..." />

  const totalScore = perf?.totalScore || 0
  const level      = Math.floor(totalScore / 500) + 1
  const xp         = totalScore % 500
  const xpPct      = (xp / 500) * 100
  const unlocked   = ACHIEVEMENTS.filter(a => a.check(perf, sess))

  return (
    <div style={{ animation: 'fadeUp .35s ease' }}>
      <div className="page-header">
        <h1 className="page-title">PLAYER PROFILE</h1>
        <p className="page-sub">Your journey, levels and achievements</p>
      </div>

      <div className="profile-hero mb24">
        <div className="avatar lg">{user?.name?.[0]}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 21, fontWeight: 700, marginBottom: 3 }}>{user?.name}</div>
          <div className="text-muted text-sm mb16">@{user?.username} · {user?.email}</div>
          <div className="flex justify-between mb8">
            <span className="text-muted text-sm">Level Progress</span>
            <span style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 20, fontWeight: 900, color: 'var(--gold)' }}>LVL {level}</span>
          </div>
          <div className="lvl-track">
            <div className="lvl-fill" style={{ width: `${xpPct}%` }} />
          </div>
          <div className="text-muted text-xs mt8">{xp} / 500 XP to Level {level + 1}</div>
        </div>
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

      <div className="card">
        <div className="card-title">🏅 Achievements — {unlocked.length}/{ACHIEVEMENTS.length} Unlocked</div>
        <div className="ach-grid">
          {ACHIEVEMENTS.map(a => {
            const on = a.check(perf, sess)
            return (
              <div key={a.name} className={`ach-card ${on ? '' : 'locked'}`}>
                <div className="ach-icon">{a.icon}</div>
                <div className="ach-name">{a.name}</div>
                <div className="ach-desc">{a.desc}</div>
                {on && <div className="ach-unlocked">✓ UNLOCKED</div>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─── QuestionsPage (Admin) ────────────────────────────────────────────────────
const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology']
const DIFFS    = ['EASY', 'MEDIUM', 'HARD']
const EF       = { questionText: '', subject: 'Mathematics', difficulty: 'EASY', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 0 }

export function QuestionsPage({ notify }) {
  const [qs,      setQs]      = useState([])
  const [loading, setLoad]    = useState(true)
  const [modal,   setModal]   = useState(false)
  const [editId,  setEditId]  = useState(null)
  const [form,    setForm]    = useState(EF)
  const [saving,  setSaving]  = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [search,  setSearch]  = useState('')
  const [fSubj,   setFSubj]   = useState('All')

  useEffect(() => { load() }, [])
  const load = async () => { setLoad(true); try { const r = await adminAPI.getQuestions(); setQs(r.data.data || []) } catch { notify('Failed to load', 'error') } finally { setLoad(false) } }

  const openAdd  = () => { setEditId(null); setForm(EF); setModal(true) }
  const openEdit = q => { setEditId(q.questionId); setForm({ questionText: q.questionText, subject: q.subject, difficulty: q.difficulty, optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD, correctAnswer: q.correctAnswer }); setModal(true) }
  const set      = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    if (!form.questionText.trim() || !form.optionA || !form.optionB || !form.optionC || !form.optionD) { notify('Fill all fields!', 'warn'); return }
    setSaving(true)
    try {
      editId ? await adminAPI.updateQuestion(editId, form) : await adminAPI.addQuestion(form)
      notify(editId ? 'Question updated ✅' : 'Question added ✅', 'success')
      setModal(false); load()
    } catch (e) { notify(e.response?.data?.message || 'Save failed', 'error') }
    finally { setSaving(false) }
  }

  const doDelete = async () => {
    try { await adminAPI.deleteQuestion(confirm.id); notify('Deleted', 'info'); setConfirm(null); load() }
    catch { notify('Delete failed', 'error') }
  }

  const filtered = qs.filter(q => q.active && (fSubj === 'All' || q.subject === fSubj) &&
    (q.questionText.toLowerCase().includes(search.toLowerCase()) || q.subject.toLowerCase().includes(search.toLowerCase())))

  if (loading) return <Loader text="Loading question bank..." />

  return (
    <div style={{ animation: 'fadeUp .35s ease' }}>
      <div className="flex justify-between items-center mb24">
        <div>
          <h1 className="page-title">QUESTION BANK</h1>
          <p className="page-sub">{qs.filter(q => q.active).length} active questions</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Question</button>
      </div>

      <div className="card mb16">
        <div className="flex g12">
          <input className="form-input" style={{ flex: 1 }} placeholder="🔍 Search questions..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ width: 180 }} value={fSubj} onChange={e => setFSubj(e.target.value)}>
            <option value="All">All Subjects</option>
            {SUBJECTS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        <table className="tbl">
          <thead><tr><th>#</th><th>Question</th><th>Subject</th><th>Difficulty</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map((q, i) => (
              <tr key={q.questionId}>
                <td className="mono text-muted" style={{ fontSize: 12 }}>{i + 1}</td>
                <td style={{ maxWidth: 340, fontSize: 13 }}>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 330 }}>{q.questionText}</div>
                </td>
                <td><SubjectBadge subject={q.subject} /></td>
                <td><DiffBadge diff={q.difficulty} /></td>
                <td>
                  <div className="flex g8">
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(q)}>✏ Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setConfirm({ id: q.questionId, name: q.questionText.slice(0, 40) })}>🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-muted text-center" style={{ padding: '32px 0' }}>No questions match your filter</p>}
      </div>

      {modal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-hdr">
              <span className="modal-title">{editId ? 'EDIT QUESTION' : 'ADD QUESTION'}</span>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>

            <div className="settings-grid" style={{ marginBottom: 14 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Subject</label>
                <select className="form-select" value={form.subject} onChange={e => set('subject', e.target.value)}>
                  {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Difficulty</label>
                <select className="form-select" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                  {DIFFS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Question Text</label>
              <textarea className="form-textarea" placeholder="Enter the question..."
                value={form.questionText} onChange={e => set('questionText', e.target.value)} />
            </div>

            {['A', 'B', 'C', 'D'].map((letter, i) => (
              <div key={letter} className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="radio" name="correct" checked={form.correctAnswer === i}
                    onChange={() => set('correctAnswer', i)} style={{ accentColor: 'var(--accent)' }} />
                  Option {letter}
                  {form.correctAnswer === i && <span style={{ color: 'var(--green)', fontSize: 10 }}>✓ CORRECT</span>}
                </label>
                <input className="form-input" placeholder={`Option ${letter}`}
                  value={form[`option${letter}`]} onChange={e => set(`option${letter}`, e.target.value)} />
              </div>
            ))}

            <div className="modal-ftr">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>
                {saving ? 'Saving...' : editId ? 'Update' : 'Add Question'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirm && (
        <ConfirmModal title="DELETE QUESTION" msg={`Delete: "${confirm.name}..."?`}
          onConfirm={doDelete} onCancel={() => setConfirm(null)} />
      )}
    </div>
  )
}

// ─── StudentsPage (Admin) ─────────────────────────────────────────────────────
export function StudentsPage({ notify }) {
  const [students, setStudents] = useState([])
  const [selected, setSelected] = useState(null)
  const [perf,     setPerf]     = useState(null)
  const [loading,  setLoad]     = useState(true)
  const [loadPerf, setLoadPerf] = useState(false)

  useEffect(() => { load() }, [])
  const load = async () => { setLoad(true); try { const r = await adminAPI.getStudents(); setStudents(r.data.data || []) } catch { notify('Failed', 'error') } finally { setLoad(false) } }

  const viewPerf = async s => {
    setSelected(s); setLoadPerf(true)
    try { const r = await adminAPI.getStudentPerf(s.userId); setPerf(r.data.data) }
    catch { notify('Failed to load performance', 'error') }
    finally { setLoadPerf(false) }
  }

  const COLORS = { Mathematics: '#f59e0b', Physics: '#06b6d4', Chemistry: '#10b981', Biology: '#f43f5e' }

  if (loading) return <Loader text="Loading students..." />

  return (
    <div style={{ animation: 'fadeUp .35s ease' }}>
      <div className="page-header">
        <h1 className="page-title">STUDENT REPORTS</h1>
        <p className="page-sub">{students.length} registered students</p>
      </div>

      <div className="grid2">
        <div className="card" style={{ maxHeight: 600, overflowY: 'auto' }}>
          <div className="card-title">All Students</div>
          {students.length === 0
            ? <p className="text-muted">No students yet</p>
            : students.map(s => (
              <div key={s.userId} onClick={() => viewPerf(s)}
                style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 13px', borderRadius: 'var(--r)', cursor: 'pointer', marginBottom: 7, background: selected?.userId === s.userId ? 'rgba(0,212,255,.08)' : 'var(--bg3)', border: `1px solid ${selected?.userId === s.userId ? 'rgba(0,212,255,.22)' : 'var(--border)'}`, transition: 'all .18s' }}>
                <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>{s.name?.[0]}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{s.name}</div>
                  <div className="text-muted text-xs">@{s.username} · {s.totalGames} games</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 13, fontWeight: 700, color: 'var(--gold)' }}>{s.totalScore?.toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: s.accuracy >= 75 ? 'var(--green)' : s.accuracy >= 50 ? 'var(--gold)' : 'var(--red)' }}>{Math.round(s.accuracy)}%</div>
                </div>
              </div>
            ))
          }
        </div>

        <div className="card">
          <div className="card-title">{selected ? `📊 ${selected.name}` : 'Select a Student'}</div>
          {!selected && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text3)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>👈</div>
              <div>Click a student to view analytics</div>
            </div>
          )}
          {selected && loadPerf && <Loader text="Loading..." />}
          {selected && !loadPerf && perf && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 11, marginBottom: 18 }}>
                {[
                  { l: 'Games',       v: perf.totalGames, c: 'var(--accent)'  },
                  { l: 'Total Score', v: perf.totalScore, c: 'var(--gold)'    },
                  { l: 'Best Score',  v: perf.bestScore,  c: 'var(--accent2)' },
                  { l: 'Streak',      v: `×${perf.bestStreak}`, c: 'var(--green)' },
                ].map(x => (
                  <div key={x.l} style={{ background: 'var(--bg3)', padding: '11px', borderRadius: 'var(--r)', border: '1px solid var(--border)' }}>
                    <div style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 17, fontWeight: 700, color: x.c }}>{x.v}</div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: 1, marginTop: 3 }}>{x.l}</div>
                  </div>
                ))}
              </div>

              <div className="card-title" style={{ marginBottom: 11 }}>Subject Accuracy</div>
              {Object.entries(perf.subjects || {}).map(([subj, v]) => {
                const pct = Math.round(v.accuracy)
                return (
                  <div key={subj} className="mb12">
                    <div className="flex justify-between mb4">
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{subj}</span>
                      <span style={{ fontFamily: "'Share Tech Mono',monospace", fontSize: 12, color: COLORS[subj], fontWeight: 700 }}>{pct}%</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ '--w': `${pct}%`, '--c': COLORS[subj] }} />
                    </div>
                  </div>
                )
              })}

              {perf.weakSubject && perf.weakSubject !== 'N/A' && (
                <div style={{ marginTop: 14, padding: '11px 13px', background: 'rgba(255,59,92,.07)', border: '1px solid rgba(255,59,92,.22)', borderRadius: 'var(--r)', fontSize: 13 }}>
                  ⚠ <strong style={{ color: 'var(--red)' }}>Weak Area:</strong> {perf.weakSubject}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
