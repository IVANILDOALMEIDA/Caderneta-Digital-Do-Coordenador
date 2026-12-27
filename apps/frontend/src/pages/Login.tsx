import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { CONFIG } from '../config'
import { ApiError } from '../lib/errors'
import { errorMessage } from '../lib/format'
import { usePageTitle } from '../lib/hooks'
import { Alert, Button, PasswordField, TextField } from '../ui/components'
import { Icon } from '../ui/Icon'

export default function Login() {
  usePageTitle('Entrar')
  const { user, login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const destino = (loc.state as { de?: string } | null)?.de ?? '/'

  if (user) return <Navigate to={destino} replace />

  async function submeter(e: FormEvent) {
    e.preventDefault()
    const f: Record<string, string> = {}
    if (!u.trim()) f.identificador = 'Escreva o seu nome de utilizador.'
    if (!p) f.password = 'Escreva a sua palavra-passe.'
    setErros(f)
    if (Object.keys(f).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      await login(u.trim(), p)
      nav(destino, { replace: true })
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }

  return (
    <div className="login">
      <section className="login-hero" aria-label="Apresentação">
        <div className="brand brand-light">
          <span className="brand-mark" aria-hidden="true"><Icon name="book" size={22} /></span>
          <span><strong>{CONFIG.appNome.toUpperCase()}</strong></span>
        </div>
        <div className="login-pitch">
          <p className="eyebrow eyebrow-light"><span className="eyebrow-line" aria-hidden="true" />Bem-vindo à sua plataforma</p>
          <p className="login-title" role="presentation">Cada aluno acompanhado.<br />Cada ocorrência <span className="accent">registada.</span></p>
          <p className="login-lead">Alunos, ocorrências, medidas e encarregados num só lugar, com informação clara para decidir com responsabilidade.</p>
        </div>
        <p className="login-foot">&copy; {new Date().getFullYear()} Caderneta Digital. Todos os direitos reservados.</p>
      </section>

      <main className="login-panel">
        <div className="login-box">
          <p className="eyebrow">Área reservada</p>
          <h1>Bem-vindo de volta.</h1>
          <p className="subtitle">Introduza os seus dados para aceder à plataforma.</p>
          <form onSubmit={(e) => void submeter(e)} noValidate>
            {msg && <Alert kind="error">{msg}</Alert>}
            <TextField label="Utilizador" value={u} onChange={setU} error={erros.identificador} autoComplete="username" required autoFocus placeholder="nome.apelido" />
            <PasswordField label="Palavra-passe" value={p} onChange={setP} error={erros.password} autoComplete="current-password" required placeholder="A sua palavra-passe" />
            <Button type="submit" disabled={a} className="btn-block">{a ? 'A entrar…' : <>Entrar na plataforma <Icon name="arrow" size={18} /></>}</Button>
          </form>
          <p className="login-note"><Icon name="shield" size={18} /> O acesso é pessoal e as acções ficam registadas para auditoria.</p>
        </div>
        <p className="login-help">Problemas no acesso? Contacte o administrador do sistema.</p>
      </main>
    </div>
  )
}
