import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/errors'
import { errorMessage, fmtDate } from '../lib/format'
import { useApi, useDebounced, usePageTitle } from '../lib/hooks'
import { patch, post } from '../lib/http'
import type { Aluno, Classe, Curso, Pagina, Turma, Turno } from '../types'
import {
  Alert, Button, CheckField, Chip, EmptyState, ErrorBox, Loading, Modal, PageHeader, Pagination,
  SelectField, TableWrap, TextField, turmaNome,
} from '../ui/components'
import { useToast } from '../ui/Toast'

export function AlunoFormModal({ aluno, onClose, onSaved }: { aluno?: Aluno; onClose: () => void; onSaved: (a: Aluno) => void }) {
  const toast = useToast()
  const turmas = useApi<Turma[]>('/turmas')
  const [f, setF] = useState({
    numeroProcesso: aluno?.numeroProcesso ?? '', nomeCompleto: aluno?.nomeCompleto ?? '',
    dataNascimento: aluno?.dataNascimento ?? '', turmaId: aluno ? String(aluno.turmaId) : '', activo: aluno?.activo ?? true,
  })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }))

  async function gravar() {
    const e: Record<string, string> = {}
    if (!f.numeroProcesso.trim()) e.numeroProcesso = 'Preencha o número de processo.'
    if (!f.nomeCompleto.trim()) e.nomeCompleto = 'Preencha o nome completo.'
    if (!f.dataNascimento) e.dataNascimento = 'Indique a data de nascimento.'
    if (!f.turmaId) e.turmaId = 'Escolha a turma.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      const body = { ...f, turmaId: Number(f.turmaId) }
      const r = aluno ? await patch<Aluno>(`/alunos/${aluno.id}`, body) : await post<Aluno>('/alunos', body)
      toast(aluno ? 'Aluno actualizado.' : 'Aluno registado.')
      onSaved(r)
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }

  return (
    <Modal title={aluno ? 'Editar aluno' : 'Novo aluno'} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Guardar'}</Button></>}>
      {msg && <Alert kind="error">{msg}</Alert>}
      <TextField label="Número de processo" value={f.numeroProcesso} onChange={(v) => set('numeroProcesso', v)} error={erros.numeroProcesso} required />
      <TextField label="Nome completo" value={f.nomeCompleto} onChange={(v) => set('nomeCompleto', v)} error={erros.nomeCompleto} required />
      <TextField label="Data de nascimento" type="date" value={f.dataNascimento} onChange={(v) => set('dataNascimento', v)} error={erros.dataNascimento} required />
      <SelectField label="Turma" value={f.turmaId} onChange={(v) => set('turmaId', v)} error={erros.turmaId} required placeholder="Escolha a turma"
        options={(turmas.data ?? []).map((t) => ({ value: t.id, label: `${turmaNome(t)} · ${t.anoLectivo}` }))} />
      {aluno && <CheckField label="Aluno activo" checked={f.activo} onChange={(v) => set('activo', v)} hint="Um aluno desactivado deixa de aparecer nas pesquisas, mas o histórico é mantido." />}
    </Modal>
  )
}

export default function Alunos() {
  usePageTitle('Alunos')
  const { pode } = useAuth()
  const [sp, setSp] = useSearchParams()
  const [q, setQ] = useState(sp.get('q') ?? '')
  const dq = useDebounced(q.trim(), 300)
  const [turnoId, setTurnoId] = useState('')
  const [cursoId, setCursoId] = useState('')
  const [classeId, setClasseId] = useState('')
  const [turmaId, setTurmaId] = useState('')
  const [mostrar, setMostrar] = useState('true')
  const page = Number(sp.get('page') ?? 1) || 1
  const [novo, setNovo] = useState(false)

  const turnos = useApi<Turno[]>('/turnos')
  const cursos = useApi<Curso[]>('/cursos')
  const classes = useApi<Classe[]>('/classes')
  const turmas = useApi<Turma[]>('/turmas', { turnoId, cursoId, classeId })
  const { data, loading, error, reload } = useApi<Pagina<Aluno>>('/alunos', { q: dq, turnoId, cursoId, classeId, turmaId, activo: mostrar === 'todos' ? '' : mostrar, page, pageSize: 10 })

  const irParaPagina = (p: number) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n) }
  useEffect(() => { if (page !== 1) irParaPagina(1) /* volta à 1.ª página quando os filtros mudam */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, turnoId, cursoId, classeId, turmaId, mostrar])

  const limpar = () => { setQ(''); setTurnoId(''); setCursoId(''); setClasseId(''); setTurmaId(''); setMostrar('true') }

  return (
    <div className="page">
      <PageHeader title="Alunos" subtitle="Pesquise por nome ou número de processo e abra a ficha do aluno."
        actions={pode('ADMINISTRADOR', 'COORDENADOR') ? <Button onClick={() => setNovo(true)}>Novo aluno</Button> : undefined} />
      <section className="card" aria-label="Filtros">
        <div className="filtros">
          <TextField label="Pesquisar" type="search" value={q} onChange={setQ} placeholder="Nome ou n.º de processo" />
          <SelectField label="Turno" value={turnoId} onChange={(v) => { setTurnoId(v); setTurmaId('') }} placeholder="Todos" options={(turnos.data ?? []).map((t) => ({ value: t.id, label: t.nome }))} />
          <SelectField label="Curso" value={cursoId} onChange={(v) => { setCursoId(v); setTurmaId('') }} placeholder="Todos" options={(cursos.data ?? []).map((t) => ({ value: t.id, label: t.nome }))} />
          <SelectField label="Classe" value={classeId} onChange={(v) => { setClasseId(v); setTurmaId('') }} placeholder="Todas" options={(classes.data ?? []).map((t) => ({ value: t.id, label: t.designacao }))} />
          <SelectField label="Turma" value={turmaId} onChange={setTurmaId} placeholder="Todas" options={(turmas.data ?? []).map((t) => ({ value: t.id, label: turmaNome(t) }))} />
          <SelectField label="Estado" value={mostrar} onChange={setMostrar} options={[{ value: 'true', label: 'Activos' }, { value: 'false', label: 'Desactivados' }, { value: 'todos', label: 'Todos' }]} />
        </div>
        <Button variant="ghost" small onClick={limpar}>Limpar filtros</Button>
      </section>

      <section className="card mt" aria-live="polite">
        {error && <ErrorBox message={error} onRetry={reload} />}
        {loading && !data && <Loading />}
        {data && (data.items.length === 0 ? <EmptyState>Nenhum aluno encontrado com estes filtros.</EmptyState> : (
          <>
            <TableWrap caption="Lista de alunos">
              <thead><tr><th scope="col">N.º processo</th><th scope="col">Nome</th><th scope="col">Turma</th><th scope="col">Nascimento</th><th scope="col">Estado</th></tr></thead>
              <tbody>
                {data.items.map((a) => (
                  <tr key={a.id}>
                    <td>{a.numeroProcesso}</td>
                    <td><Link to={`/alunos/${a.id}`}>{a.nomeCompleto}</Link></td>
                    <td>{turmaNome(a.turma)}</td>
                    <td>{fmtDate(a.dataNascimento)}</td>
                    <td>{a.activo ? <Chip tone="ok">Activo</Chip> : <Chip>Desactivado</Chip>}</td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={irParaPagina} />
          </>
        ))}
      </section>

      {novo && <AlunoFormModal onClose={() => setNovo(false)} onSaved={() => { setNovo(false); reload() }} />}
    </div>
  )
}
