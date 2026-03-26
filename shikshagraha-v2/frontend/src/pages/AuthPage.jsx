import { useState } from 'react'
import { authAPI } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function AuthPage({ notify }) {
  const { login }           = useAuth()
  const [tab,  setTab]      = useState('login')
  const [busy, setBusy]     = useState(false)
  const [err,  setErr]      = useState('')
  const [form, setForm]     = useState({ username: '', password: '', name: '', email: '', role: 'STUDENT' })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    setErr(''); setBusy(true)
    try {
      if (tab === 'login') {
        const res  = await authAPI.login({ username: form.username, password: form.password })
        const { token, ...user } = res.data.data
        login(token, user)
        notify(`Welcome back, ${user.name}! 🚀`, 'success')
      } else {
        if (!form.name.trim())  { setErr('Name is required');  setBusy(false); return }
        if (!form.email.trim()) { setErr('Email is required'); setBusy(false); return }
        const res  = await authAPI.register(form)
        const { token, ...user } = res.data.data
        login(token, user)
        notify(`Account created! Welcome ${user.name} 🎮`, 'success')
      }
    } catch (e) {
      setErr(e.response?.data?.message || 'Something went wrong. Check backend is running.')
    } finally { setBusy(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo-emoji">🎮</span>
          <div className="auth-logo-title">SHIKSHAGRAHA</div>
          <div className="auth-logo-sub">Gamified Learning Platform</div>
        </div>

        <div className="auth-tabs">
          {['login', 'register'].map(t => (
            <button key={t} className={`auth-tab ${tab === t ? 'active' : ''}`}
              onClick={() => { setTab(t); setErr('') }}>
              {t === 'login' ? '🔑 Login' : '🚀 Register'}
            </button>
          ))}
        </div>

        {tab === 'register' && (
          <>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="Your full name"
                value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e => set('role', e.target.value)}>
                <option value="STUDENT">Student</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </>
        )}

        <div className="form-group">
          <label className="form-label">Username</label>
          <input className="form-input" placeholder="Enter username"
            value={form.username} onChange={e => set('username', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()} />
        </div>

        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="••••••••"
            value={form.password} onChange={e => set('password', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()} />
        </div>

        {err && <p className="form-error mb12">⚠ {err}</p>}

        <button className="btn btn-primary btn-full" onClick={submit} disabled={busy}>
          {busy
            ? <><span className="loader loader-sm" style={{ borderTopColor: '#000' }} /> Processing...</>
            : tab === 'login' ? '🚀 Enter Mission' : '🎯 Create Account'
          }
        </button>

        <div className="auth-demo">
          <div className="auth-demo-title">Demo Credentials</div>
          <div className="auth-demo-row">
            <span style={{ color: 'var(--text2)' }}>Admin:</span>
            <span style={{ color: 'var(--accent3)' }}>admin / admin123</span>
          </div>
          <div className="auth-demo-row">
            <span style={{ color: 'var(--text2)' }}>Student:</span>
            <span style={{ color: 'var(--accent)' }}>student / pass123</span>
          </div>
        </div>
      </div>
    </div>
  )
}
