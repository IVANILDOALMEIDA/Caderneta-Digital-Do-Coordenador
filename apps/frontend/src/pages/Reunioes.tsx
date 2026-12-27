import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../lib/errors'
import { errorMessage, fmtDateTime, fromInputDateTime } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import { post } from '../lib/http'
import type { Aluno, Encarregado, Pagina, Reuniao } from '../types'
import { Alert, AlunoPicker, Button, Card, Chip, EmptyState, ErrorBox, Loading, Modal, PageHeader, SelectField, TextField } from '../ui/components'
import { useToast } from '../ui/Toast'

function ReuniaoModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const encs = useApi<Pagina<Encarregado>>('/encarregados', { pageSize: 100 })
  const [f, setF] = useState({ dataHora: '', local: '', assunto: '', participantes: '', encarregadoId: '' })
  const [aluno, setAluno] = useState<Aluno | null>(null)
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))
  async function gravar() {
    const e: Record<string, string> = {}
    if (!f.dataHora) e.dataHora = 'Indique a data e a hora da reunião.'
    else if (new Date(f.dataHora).getTime() < Date.now() - 60000) e.dataHora = 'A reunião deve ser marcada para uma data futura.'
    if (!f.assunto.trim()) e.assunto = 'Indique o assunto da reunião.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      await post('/reunioes', { dataHora: fromInputDateTime(f.dataHora), local: f.local, assunto: f.assunto, participantes: f.participantes, alunoId: aluno?.id, encarregadoId: f.encarregadoId ? Number(f.encarregadoId) : undefined })
      toast('Reunião agendada. Vai receber um lembrete.')
      onSaved()
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }
  return (
    <Modal title="Agendar reunião" onClose={onClose} wide
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Agendar'}</Button></>}>
      {msg && <Alert kind="error">{msg}</Alert>}
      <div className="form-grid">
        <TextField label="Data e hora" type="datetime-local" value={f.dataHora} onChange={(v) => set('dataHora', v)} error={erros.dataHora} required />
        <TextField label="Local" value={f.local} onChange={(v) => set('local', v)} />
      </div>
      <TextField label="Assunto" value={f.assunto} onChange={(v) => set('assunto', v)} error={erros.assunto} required />
      <TextField label="Participantes (opcional)" value={f.participantes} onChange={(v) => set('participantes', v)} />
      <SelectField label="Encarregado (opcional)" value={f.encarregadoId} onChange={(v) => set('encarregadoId', v)} placeholder="Nenhum" options={(encs.data?.items ?? []).map((e) => ({ value: e.id, label: e.nomeCompleto }))} />
      {aluno ? <p>Aluno: <Chip tone="info">{aluno.nomeCompleto}</Chip> <Button small variant="ghost" onClick={() => setAluno(null)}>Remover</Button></p> : <AlunoPicker onPick={setAluno} label="Aluno em causa (opcional)" />}
    </Modal>
  )
}

export default function Reunioes() {
  usePageTitle('Reuniões')
  const { data, loading, error, reload } = useApi<Reuniao[]>('/reunioes')
  const [novo, setNovo] = useState(false)
  const agora = new Date().toISOString()
  const proximas = (data ?? []).filter((r) => r.dataHora >= agora)
  const passadas = (data ?? []).filter((r) => r.dataHora < agora).reverse()
  const item = (r: Reuniao) => (
    <li key={r.id}>
      <strong>{r.assunto}</strong> <span className="muted">· {fmtDateTime(r.dataHora)}{r.local ? ` · ${r.local}` : ''}</span><br />
      <span className="muted">
        {r.aluno && <>Aluno: <Link to={`/alunos/${r.aluno.id}`}>{r.aluno.nomeCompleto}</Link>. </>}
        {r.encarregado && <>Encarregado: {r.encarregado.nomeCompleto}. </>}
        {r.participantes && <>Participantes: {r.participantes}.</>}
      </span>
    </li>
  )
  return (
    <div className="page">
      <PageHeader title="Reuniões" subtitle="Reuniões de acompanhamento agendadas por si." actions={<Button onClick={() => setNovo(true)}>Agendar reunião</Button>} />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && <Loading />}
      {data && (
        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          <Card title="Próximas">{proximas.length === 0 ? <EmptyState>Não há reuniões agendadas.</EmptyState> : <ul className="lista-simples">{proximas.map(item)}</ul>}</Card>
          <Card title="Anteriores">{passadas.length === 0 ? <EmptyState>Ainda não há reuniões anteriores.</EmptyState> : <ul className="lista-simples">{passadas.map(item)}</ul>}</Card>
        </div>
      )}
      {novo && <ReuniaoModal onClose={() => setNovo(false)} onSaved={() => { setNovo(false); reload() }} />}
    </div>
  )
}
