import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { get, hasToken, post, setToken } from '../lib/http'
import type { Perfil, Utilizador } from '../types'

interface AuthValue {
  user: Utilizador | null
  loading: boolean
  login: (identificador: string, password: string) => Promise<void>
  logout: () => Promise<void>
  pode: (...perfis: Perfil[]) => boolean
}

const AuthCtx = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Utilizador | null>(null)
  const [loading, setLoading] = useState(hasToken())

  useEffect(() => {
    if (!hasToken()) return
    get<Utilizador>('/auth/me')
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const expirou = () => setUser(null)
    window.addEventListener('cdc-sessao-expirada', expirou)
    return () => window.removeEventListener('cdc-sessao-expirada', expirou)
  }, [])

  const login = useCallback(async (identificador: string, password: string) => {
    const r = await post<{ token: string; utilizador: Utilizador }>('/auth/login', { identificador, password })
    setToken(r.token)
    setUser(r.utilizador)
  }, [])

  const logout = useCallback(async () => {
    try { await post('/auth/logout') } catch { /* a sessão termina na mesma */ }
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo<AuthValue>(() => ({
    user, loading, login, logout,
    pode: (...perfis) => !!user && perfis.includes(user.perfil),
  }), [user, loading, login, logout])

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth(): AuthValue {
  const v = useContext(AuthCtx)
  if (!v) throw new Error('useAuth fora do AuthProvider')
  return v
}
