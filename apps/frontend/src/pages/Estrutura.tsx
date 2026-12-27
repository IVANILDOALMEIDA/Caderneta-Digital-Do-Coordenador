import { useState } from 'react'
import { ApiError } from '../lib/errors'
import { errorMessage } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import { patch, post } from '../lib/http'
import type { Classe, Curso, Turma, Turno } from '../types'
import { Alert, Button, Card, EmptyState, ErrorBox, Loading, Modal, PageHeader, SelectField, Tabs, TableWrap, TextField, turmaNome } from '../ui/components'
import { useToast } from '../ui/Toast'
import ListaSimples from './ListaSimples'

function TurmaModal({ turma, onClose, onSaved }: { turma?: Turma; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const turnos = useApi<Turno[]>('/turnos')
  const cursos = useApi<Curso[]>('/cursos')
  const classes = useApi<Classe[]>('/classes')
  const [f, setF] = useState({ designacao: turma?.designacao ?? '', anoLectivo: turma?.anoLectivo ?? '2026/2027', turnoId: turma ? String(turma.turnoId) : '', cursoId: turma ? String(turma.cursoId) : '', classeId: turma ? String(turma.classeId) : '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))
  async function gravar() {
    const e: Record<string, string> = {}
    if (!f.designacao.trim()) e.designacao = 'Preencha a designação (por exemplo, A ou B).'
    if (!/^\d{4}\/\d{4}$/.test(f.anoLectivo.trim())) e.anoLectivo = 'Use o formato AAAA/AAAA, por exemplo 2026/2027.'
    if (!f.turnoId) e.turnoId = 'Escolha o turno.'
    if (!f.cursoId) e.cursoId = 'Escolha o curso.'
    if (!f.classeId) e.classeId = 'Escolha a classe.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    const body = { ...f, turnoId: Number(f.turnoId), cursoId: Number(f.cursoId), classeId: Number(f.classeId) }
    try {
      if (turma) await patch(`/turmas/${turma.id}`, body)
      else await post('/turmas', body)
      toast('Turma guardada.')
      onSaved()
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }
  return (
    <Modal title={turma ? 'Editar turma' : 'Nova turma'} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Guardar'}</Button></>}>
      {msg && <Alert kind="error">{msg}</Alert>}
      <div className="form-grid">
        <TextField label="Designação" value={f.designacao} onChange={(v) => set('designacao', v)} error={erros.designacao} required />
        <TextField label="Ano lectivo" value={f.anoLectivo} onChange={(v) => set('anoLectivo', v)} error={erros.anoLectivo} required />
      </div>
      <SelectField label="Turno" value={f.turnoId} onChange={(v) => set('turnoId', v)} error={erros.turnoId} required placeholder="Escolha o turno" options={(turnos.data ?? []).map((t) => ({ value: t.id, label: t.nome }))} />
      <SelectField label="Curso" value={f.cursoId} onChange={(v) => set('cursoId', v)} error={erros.cursoId} required placeholder="Escolha o curso" options={(cursos.data ?? []).map((t) => ({ value: t.id, label: t.nome }))} />
      <SelectField label="Classe" value={f.classeId} onChange={(v) => set('classeId', v)} error={erros.classeId} required placeholder="Escolha a classe" options={(classes.data ?? []).map((t) => ({ value: t.id, label: t.designacao }))} />
    </Modal>
  )
}

function Turmas() {
  const { data, loading, error, reload } = useApi<Turma[]>('/turmas')
  const [dlg, setDlg] = useState<{ turma?: Turma } | null>(null)
  return (
    <Card title="Turmas" actions={<Button small onClick={() => setDlg({})}>Nova turma</Button>}>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && <Loading />}
      {data && (data.length === 0 ? <EmptyState>Ainda não há turmas.</EmptyState> : (
        <TableWrap caption="Lista de turmas">
          <thead><tr><th scope="col">Turma</th><th scope="col">Ano lectivo</th><th scope="col"><span className="sr-only">Acções</span></th></tr></thead>
          <tbody>{data.map((t) => (
            <tr key={t.id}><td>{turmaNome(t)}</td><td>{t.anoLectivo}</td><td><Button small variant="secondary" onClick={() => setDlg({ turma: t })} aria-label={`Editar a turma ${turmaNome(t)}`}>Editar</Button></td></tr>
          ))}</tbody>
        </TableWrap>
      ))}
      {dlg && <TurmaModal turma={dlg.turma} onClose={() => setDlg(null)} onSaved={() => { setDlg(null); reload() }} />}
    </Card>
  )
}

export default function Estrutura() {
  usePageTitle('Estrutura escolar')
  const [aba, setAba] = useState('turmas')
  return (
    <div className="page">
      <PageHeader title="Estrutura escolar" subtitle="Turnos, cursos, classes e turmas. Cada turma pertence a um turno, curso e classe, sem duplicados." />
      <Tabs label="Secções" active={aba} onChange={setAba} tabs={[{ id: 'turmas', label: 'Turmas' }, { id: 'turnos', label: 'Turnos' }, { id: 'cursos', label: 'Cursos' }, { id: 'classes', label: 'Classes' }]} />
      {aba === 'turmas' && <Turmas />}
      {aba === 'turnos' && <ListaSimples path="/turnos" campo="nome" titulo="Turnos" etiqueta="o nome do turno" />}
      {aba === 'cursos' && <ListaSimples path="/cursos" campo="nome" titulo="Cursos" etiqueta="o nome do curso" />}
      {aba === 'classes' && <ListaSimples path="/classes" campo="designacao" titulo="Classes" etiqueta="a designação da classe" />}
    </div>
  )
}
