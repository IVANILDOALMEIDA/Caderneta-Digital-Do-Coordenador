import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type Kind = 'success' | 'error' | 'info'
interface Msg { id: number; kind: Kind; texto: string }
const Ctx = createContext<(texto: string, kind?: Kind) => void>(() => {})

export const useToast = () => useContext(Ctx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const toast = useCallback((texto: string, kind: Kind = 'success') => {
    const id = Date.now() + Math.random()
    setMsgs((m) => [...m, { id, kind, texto }])
    setTimeout(() => setMsgs((m) => m.filter((x) => x.id !== id)), 6000)
  }, [])
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {msgs.map((m) => (
          <div key={m.id} className={`toast toast-${m.kind}`}>
            <span>{m.texto}</span>
            <button type="button" aria-label="Dispensar mensagem" onClick={() => setMsgs((x) => x.filter((y) => y.id !== m.id))}>×</button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
