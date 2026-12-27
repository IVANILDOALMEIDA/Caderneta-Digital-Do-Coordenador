import { ApiError } from './errors'
import { mockRequest } from './mock/server'

export { ApiError }

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3333'
const TOKEN_KEY = 'cdc-token'

export const isMock = USE_MOCK

let token: string | null = sessionStorage.getItem(TOKEN_KEY)

export function setToken(t: string | null) {
  token = t
  if (t) sessionStorage.setItem(TOKEN_KEY, t)
  else sessionStorage.removeItem(TOKEN_KEY)
}
export function hasToken() {
  return token !== null
}

type Query = Record<string, unknown> | undefined

function toSearch(query: Query): string {
  if (!query) return ''
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '') continue
    p.set(k, String(v))
  }
  const s = p.toString()
  return s ? `?${s}` : ''
}

async function request<T>(method: string, path: string, query?: Query, body?: unknown): Promise<T> {
  if (USE_MOCK) {
    const q: Record<string, string> = {}
    for (const [k, v] of Object.entries(query ?? {})) {
      if (v !== undefined && v !== null && v !== '') q[k] = String(v)
    }
    return mockRequest<T>(method, path, q, body, token)
  }
  let res: Response
  try {
    res = await fetch(`${BASE}${path}${toSearch(query)}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Não foi possível contactar o servidor. Verifique a ligação e tente novamente.')
  }
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) {
    if (res.status === 401 && token) {
      setToken(null)
      window.dispatchEvent(new Event('cdc-sessao-expirada'))
    }
    throw new ApiError(res.status, data?.message ?? 'O pedido não pôde ser concluído.', data?.fields ?? {})
  }
  return data as T
}

export const get = <T,>(path: string, query?: Query) => request<T>('GET', path, query)
export const post = <T,>(path: string, body?: unknown) => request<T>('POST', path, undefined, body ?? {})
export const patch = <T,>(path: string, body?: unknown) => request<T>('PATCH', path, undefined, body ?? {})
