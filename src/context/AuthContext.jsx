import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('inkwell_user')) } catch { return null }
  })
  const [token,   setToken]   = useState(() => localStorage.getItem('inkwell_token'))
  const [loading, setLoading] = useState(false)

  // ── Handle OAuth2 redirect: token arrives as ?token= query param ──
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const oauthToken = params.get('token')
    if (oauthToken) {
      // Store token immediately
      localStorage.setItem('inkwell_token', oauthToken)
      setToken(oauthToken)
      // Fetch user profile using the token
      authAPI.getProfileByToken(oauthToken)
        .then(res => {
          const u = res.data
          localStorage.setItem('inkwell_user', JSON.stringify(u))
          setUser(u)
        })
        .catch(() => {})
        .finally(() => {
          // Clean the URL
          window.history.replaceState({}, '', window.location.pathname)
        })
    }
  }, [])

  const saveAuth = (authResponse) => {
    const { accessToken, user: u } = authResponse.data
    localStorage.setItem('inkwell_token', accessToken)
    localStorage.setItem('inkwell_user',  JSON.stringify(u))
    setToken(accessToken)
    setUser(u)
  }

  const login = async (credentials) => {
    setLoading(true)
    try {
      const res = await authAPI.login(credentials)
      saveAuth(res)
      return { success: true }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Invalid email or password' }
    } finally {
      setLoading(false)
    }
  }

  const register = async (data) => {
    setLoading(true)
    try {
      const res = await authAPI.register(data)
      saveAuth(res)
      return { success: true }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Registration failed' }
    } finally {
      setLoading(false)
    }
  }

  const logout = useCallback(() => {
    localStorage.removeItem('inkwell_token')
    localStorage.removeItem('inkwell_user')
    setToken(null)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    if (!token) return
    try {
      const res = await authAPI.getProfile(user?.userId)
      const updated = res.data
      localStorage.setItem('inkwell_user', JSON.stringify(updated))
      setUser(updated)
    } catch {}
  }, [token, user?.userId])

  const isAuthenticated = !!token && !!user
  const isAuthor  = isAuthenticated && (user?.role === 'AUTHOR' || user?.role === 'ADMIN')
  const isAdmin   = isAuthenticated && user?.role === 'ADMIN'
  const isReader  = isAuthenticated && user?.role === 'READER'

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      isAuthenticated, isAuthor, isAdmin, isReader,
      login, register, logout, setUser, refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
