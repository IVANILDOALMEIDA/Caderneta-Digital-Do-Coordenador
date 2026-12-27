import { useCallback, useEffect, useRef, useState } from 'react'
import { get } from './http'
import { errorMessage } from './format'

export function useDebounced<V>(value: V, ms = 300): V {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Caderneta Digital`
  }, [title])
}

interface ApiState<D> { data: D | null; loading: boolean; error: string | null }

/** Carrega dados da API. Passe `null` como caminho para não carregar. */
export function useApi<D>(path: string | null, query?: Record<string, unknown>) {
  const [state, setState] = useState<ApiState<D>>({ data: null, loading: path !== null, error: null })
  const [tick, setTick] = useState(0)
  const key = path === null ? null : `${path}?${JSON.stringify(query ?? {})}`
  const queryRef = useRef(query)
  queryRef.current = query

  useEffect(() => {
    if (path === null) {
      setState({ data: null, loading: false, error: null })
      return
    }
    let cancelado = false
    setState((s) => ({ ...s, loading: true, error: null }))
    get<D>(path, queryRef.current)
      .then((data) => { if (!cancelado) setState({ data, loading: false, error: null }) })
      .catch((e) => { if (!cancelado) setState({ data: null, loading: false, error: errorMessage(e) }) })
    return () => { cancelado = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { ...state, reload }
}
