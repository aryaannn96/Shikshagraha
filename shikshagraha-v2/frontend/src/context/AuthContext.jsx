import { createContext, useContext, useState, useEffect } from 'react'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token  = localStorage.getItem('sg_token')
    const stored = localStorage.getItem('sg_user')
    if (token && stored) { try { setUser(JSON.parse(stored)) } catch {} }
    setReady(true)
  }, [])

  const login = (token, userData) => {
    localStorage.setItem('sg_token', token)
    localStorage.setItem('sg_user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('sg_token')
    localStorage.removeItem('sg_user')
    setUser(null)
  }

  return <Ctx.Provider value={{ user, login, logout, ready }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
