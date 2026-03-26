import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useNotify } from './hooks/useNotify'
import { NotifStack } from './components/UI'
import Sidebar from './components/Sidebar'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import GamePage from './pages/GamePage'
import AnalyticsPage from './pages/AnalyticsPage'
import { LeaderboardPage, ProfilePage, QuestionsPage, StudentsPage } from './pages/Pages'

function Inner() {
  const { user, logout, ready } = useAuth()
  const { notifs, notify }      = useNotify()
  const [page, setPage]         = useState('dashboard')

  if (!ready) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
        <div className="loader" />
        <span style={{ fontFamily: "'Orbitron',sans-serif", fontSize: 13, letterSpacing: 3, color: 'var(--accent)' }}>
          SHIKSHAGRAHA
        </span>
      </div>
    )
  }

  if (!user) {
    return (
      <>
        <NotifStack notifs={notifs} />
        <AuthPage notify={notify} />
      </>
    )
  }

  const handleLogout = () => { logout(); setPage('dashboard'); notify('Logged out', 'info') }

  const renderPage = () => {
    if (user.role === 'ADMIN') {
      switch (page) {
        case 'questions':   return <QuestionsPage   notify={notify} />
        case 'students':    return <StudentsPage     notify={notify} />
        case 'leaderboard': return <LeaderboardPage  notify={notify} />
        default:            return <DashboardPage    notify={notify} />
      }
    }
    switch (page) {
      case 'game':        return <GamePage         notify={notify} />
      case 'analytics':   return <AnalyticsPage    notify={notify} />
      case 'leaderboard': return <LeaderboardPage  notify={notify} />
      case 'profile':     return <ProfilePage      notify={notify} />
      default:            return <DashboardPage    notify={notify} />
    }
  }

  return (
    <>
      <NotifStack notifs={notifs} />
      <div className="app">
        <Sidebar page={page} setPage={setPage} onLogout={handleLogout} />
        <main className="main">{renderPage()}</main>
      </div>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Inner />
    </AuthProvider>
  )
}
