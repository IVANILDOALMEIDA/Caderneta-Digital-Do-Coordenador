import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/errors'
import { PERFIL_LABEL, errorMessage } from '../lib/format'
import { usePageTitle } from '../lib/hooks'
import { post } from '../lib/http'
import { Alert, Button, Card, PageHeader, TextField } from '../ui/components'
import { useToast } from '../ui/Toast'

export default function Conta() {
  usePageTitle('A minha conta')
  const { user } = useAuth()
  const toast = useToast()
  const [f, setF] = useState({ atual: '', nova: '', confirmar: '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))

  async function submeter(ev: FormEvent) {
    ev.preventDefault()
    const e: Record<string, string> = {}
    if (!f.atual) e.atual = 'Escreva a palavra-passe actual.'
    if (f.nova.length < 8) e.nova = 'A nova palavra-passe deve ter pelo menos 8 caracteres.'
    if (f.confirmar !== f.nova) e.confirmar = 'A confirmação não é igual à nova palavra-passe.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      await post('/auth/password', { atual: f.atual, nova: f.nova })
      toast('Palavra-passe alterada.')
      setF({ atual: '', nova: '', confirmar: '' })
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }

  return (
    <div className="page">
      <PageHeader title="A minha conta" />
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <Card title="Os meus dados">
          <dl className="dl">
            <dt>Nome</dt><dd>{user?.nome}</dd>
            <dt>Utilizador</dt><dd>{user?.identificador}</dd>
            <dt>Perfil</dt><dd>{user ? PERFIL_LABEL[user.perfil] : ''}</dd>
            {user?.turno && <><dt>Turno</dt><dd>{user.turno.nome}</dd></>}
          </dl>
        </Card>
        <Card title="Alterar palavra-passe">
          <form onSubmit={(ev) => void submeter(ev)} noValidate>
            {msg && <Alert kind="error">{msg}</Alert>}
            <TextField label="Palavra-passe actual" type="password" value={f.atual} onChange={(v) => set('atual', v)} error={erros.atual} required autoComplete="current-password" />
            <TextField label="Nova palavra-passe" type="password" value={f.nova} onChange={(v) => set('nova', v)} error={erros.nova} required autoComplete="new-password" hint="Pelo menos 8 caracteres." />
            <TextField label="Confirmar a nova palavra-passe" type="password" value={f.confirmar} onChange={(v) => set('confirmar', v)} error={erros.confirmar} required autoComplete="new-password" />
            <Button type="submit" disabled={a}>{a ? 'A guardar…' : 'Alterar palavra-passe'}</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
