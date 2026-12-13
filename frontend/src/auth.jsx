import { createContext, useCallback, useContext, useState } from 'react'
import { request } from './api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('session')))

  const logout = useCallback(() => {
    localStorage.removeItem('session')
    setSession(null)
  }, [])

  const login = async (email, password) => {
    const data = await request('/auth/login', { method: 'POST', body: { email, password } })
    const next = { token: data.access_token, user: data.user }
    localStorage.setItem('session', JSON.stringify(next))
    setSession(next)
  }

  const token = session?.token
  /** Authenticated request; an expired token logs the user out. */
  const api = useCallback(async (path, options) => {
    try {
      return await request(path, { ...options, token })
    } catch (error) {
      if (error.status === 401) logout()
      throw error
    }
  }, [token, logout])

  return <AuthContext.Provider value={{ user: session?.user, login, logout, api }}>{children}</AuthContext.Provider>
}
