import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '@/services/authService'
import { onUnauthorized, setAuthToken } from '@/services/http'

/**
 * The signed-in user. Holds the access token from POST /auth/login (kept in
 * localStorage until it expires) and sends it with every API request.
 * Permissions are enforced by the backend; the UI only hides what a role cannot use.
 */
const STORAGE_KEY = 'school.auth'
const CHAT_PREFIX = 'school.chat.'

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved?.token && new Date(saved.expiresAt) > new Date()) return saved
  } catch {
    // ignore unreadable storage
  }
  localStorage.removeItem(STORAGE_KEY)
  return null
}

function clearChats() {
  for (const key of Object.keys(sessionStorage)) if (key.startsWith(CHAT_PREFIX)) sessionStorage.removeItem(key)
}

const initial = load()
setAuthToken(initial?.token ?? null) // before the first request

const SessionContext = createContext(null)

export function SessionProvider({ children }) {
  const [auth, setAuth] = useState(initial)
  const [notice, setNotice] = useState(null)

  /** Store a token response from login or a password change. */
  const applyToken = useCallback((res) => {
    const value = { token: res.access_token, expiresAt: res.expires_at, user: res.user }
    setAuthToken(value.token)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    setAuth(value)
  }, [])

  const signIn = useCallback(
    async (username, password) => {
      const res = await authService.login(username, password)
      clearChats()
      setNotice(null)
      applyToken(res)
      return res.user
    },
    [applyToken],
  )

  const signOut = useCallback((reason) => {
    setAuthToken(null)
    localStorage.removeItem(STORAGE_KEY)
    clearChats() // assistant conversations may hold school data: never leave them for the next user
    setNotice(reason ?? null)
    setAuth(null)
  }, [])

  // The server rejected our token (expired, password changed, account deactivated).
  useEffect(() => onUnauthorized((message) => signOut(message || 'Please sign in again.')), [signOut])

  // Sign out when the token expires, even if the page stays open.
  useEffect(() => {
    if (!auth) return undefined
    const ms = new Date(auth.expiresAt).getTime() - Date.now()
    const timer = setTimeout(() => signOut('Your session has expired. Please sign in again.'), Math.max(0, Math.min(ms, 2 ** 31 - 1)))
    return () => clearTimeout(timer)
  }, [auth, signOut])

  // Other tabs: follow sign-in / sign-out.
  useEffect(() => {
    const sync = (e) => {
      if (e.key !== STORAGE_KEY) return
      const next = load()
      setAuthToken(next?.token ?? null)
      setAuth(next)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  // Refresh the account details (role, name) once on start.
  useEffect(() => {
    if (!initial) return
    authService
      .me()
      .then((user) => setAuth((a) => (a ? { ...a, user } : a)))
      .catch(() => {})
  }, [])

  const value = useMemo(() => {
    const user = auth?.user
    return {
      signedIn: Boolean(user),
      user,
      // teacher ID for teachers (used for "My profile" and permissions), username for admins
      userId: user ? (user.role === 'teacher' ? user.teacher_id : user.username) : null,
      role: user?.role ?? null,
      name: user?.full_name ?? '',
      isAdmin: user?.role === 'admin',
      expiresAt: auth?.expiresAt,
      notice,
      signIn,
      signOut,
      applyToken,
    }
  }, [auth, notice, signIn, signOut, applyToken])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside SessionProvider')
  return ctx
}
