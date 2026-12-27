import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/errors'
import { PERFIL_LABEL, errorMessage, opcoes } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import { patch, post } from '../lib/http'
import type { Perfil, Turno, Utilizador } from '../types'
import { Alert, Button, Card, CheckField, Chip, ErrorBox, Loading, Modal, PageHeader, SelectField, TableWrap, TextField } from '../ui/components'
import { useToast } from '../ui/Toast'

function UserModal({ u, onClose, onSaved }: { u?: Utilizador; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const turnos = useApi<Turno[]>('/turnos')
  const [f, setF] = useState({ nome: u?.nome ?? '', identificador: u?.identificador ?? '', perfil: (u?.perfil ?? 'COORDENADOR') as Perfil, turnoId: u?.turnoId ? String(u.turnoId) : '', activo: u?.activo ?? true, password: '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))
  async function gravar() {
    const e: Record<string, string> = {}
    if (!f.nome.trim()) e.nome = 'Preencha o nome.'
    if (!f.identificador.trim()) e.identificador = 'Preencha o nome de utilizador.'
    if (f.perfil === 'COORDENADOR' && !f.turnoId) e.turnoId = 'Escolha o turno do coordenador.'
    if (!u && !f.password) e.password = 'Defina a palavra-passe inicial.'
    if (f.password && f.password.length < 8) e.password = 'Use pelo menos 8 caracteres.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    const body = { nome: f.nome, identificador: f.identificador, perfil: f.perfil, turnoId: f.perfil === 'COORDENADOR' ? Number(f.turnoId) : null, activo: f.activo, ...(f.password ? { password: f.password } : {}) }
    try {
      if (u) await patch(`/utilizadores/${u.id}`, body)
      else await post('/utilizadores', body)
      toast('Utilizador guardado.')
      onSaved()
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }
  return (
    <Modal title={u ? 'Editar utilizador' : 'Novo utilizador'} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Guardar'}</Button></>}>
      {msg && <Alert kind="error">{msg}</Alert>}
      <TextField label="Nome completo" value={f.nome} onChange={(v) => set('nome', v)} error={erros.nome} required />
      <TextField label="Nome de utilizador (para entrar)" value={f.identificador} onChange={(v) => set('identificador', v)} error={erros.identificador} required autoComplete="off" />
      <SelectField label="Perfil" value={f.perfil} onChange={(v) => set('perfil', v as Perfil)} options={opcoes(PERFIL_LABEL)} required />
      {f.perfil === 'COORDENADOR' && <SelectField label="Turno" value={f.turnoId} onChange={(v) => set('turnoId', v)} error={erros.turnoId} required placeholder="Escolha o turno" options={(turnos.data ?? []).map((t) => ({ value: t.id, label: t.nome }))} />}
      <TextField label={u ? 'Nova palavra-passe (deixe em branco para manter)' : 'Palavra-passe inicial'} type="password" value={f.password} onChange={(v) => set('password', v)} error={erros.password} required={!u} autoComplete="new-password" hint="Pelo menos 8 caracteres." />
      {u && <CheckField label="Conta activa" checked={f.activo} onChange={(v) => set('activo', v)} hint="Uma conta desactivada não consegue entrar, mas o histórico do utilizador é mantido." />}
    </Modal>
  )
}

export default function Utilizadores() {
  usePageTitle('Utilizadores')
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<Utilizador[]>('/utilizadores')
  const [dlg, setDlg] = useState<{ u?: Utilizador } | null>(null)
  return (
    <div className="page">
      <PageHeader title="Utilizadores" subtitle="Crie contas, atribua perfis e active ou desactive o acesso." actions={<Button onClick={() => setDlg({})}>Novo utilizador</Button>} />
      <Card>
        {error && <ErrorBox message={error} onRetry={reload} />}
        {loading && !data && <Loading />}
        {data && (
          <TableWrap caption="Lista de utilizadores">
            <thead><tr><th scope="col">Nome</th><th scope="col">Utilizador</th><th scope="col">Perfil</th><th scope="col">Turno</th><th scope="col">Estado</th><th scope="col"><span className="sr-only">Acções</span></th></tr></thead>
            <tbody>
              {data.map((x) => (
                <tr key={x.id}>
                  <td>{x.nome}{x.id === user?.id && <span className="muted"> (você)</span>}</td>
                  <td>{x.identificador}</td>
                  <td>{PERFIL_LABEL[x.perfil]}</td>
                  <td>{x.turno?.nome ?? '—'}</td>
                  <td>{x.activo ? <Chip tone="ok">Activa</Chip> : <Chip>Desactivada</Chip>}</td>
                  <td><Button small variant="secondary" onClick={() => setDlg({ u: x })} aria-label={`Editar ${x.nome}`}>Editar</Button></td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>
      {dlg && <UserModal u={dlg.u} onClose={() => setDlg(null)} onSaved={() => { setDlg(null); reload() }} />}
    </div>
  )
}
