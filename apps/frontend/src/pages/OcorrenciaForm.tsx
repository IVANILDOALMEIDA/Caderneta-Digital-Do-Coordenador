import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/errors'
import {
  FUNCAO_LABEL, GRAVIDADE_LABEL, TIPO_PARTICIPANTE_LABEL, errorMessage, fromInputDateTime, nowInputDateTime, opcoes, toInputDateTime,
} from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import { patch, post } from '../lib/http'
import type { Aluno, Categoria, FuncaoParticipante, Gravidade, Ocorrencia, TipoParticipante, Turno } from '../types'
import { Alert, AlunoPicker, Button, Card, ErrorBox, Loading, PageHeader, SelectField, TextAreaField, TextField, turmaNome } from '../ui/components'
import { useToast } from '../ui/Toast'

interface AlunoSel { alunoId: number; nome: string; detalhe: string; observacao: string }
interface PartSel { tipo: TipoParticipante; nome: string; funcao: FuncaoParticipante; nota: string }

export default function OcorrenciaForm() {
  const { id } = useParams()
  const edicao = !!id
  usePageTitle(edicao ? 'Editar ocorrência' : 'Nova ocorrência')
  const { user } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const cats = useApi<Categoria[]>('/categorias')
  const turnos = useApi<Turno[]>('/turnos')
  const existente = useApi<Ocorrencia>(edicao ? `/ocorrencias/${id}` : null)

  const [f, setF] = useState({ dataHora: nowInputDateTime(), local: '', categoriaId: '', gravidade: 'LEVE' as Gravidade, descricao: '', turnoId: user?.turnoId ? String(user.turnoId) : '' })
  const [alunos, setAlunos] = useState<AlunoSel[]>([])
  const [parts, setParts] = useState<PartSel[]>([])
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))

  useEffect(() => {
    const o = existente.data
    if (!o) return
    setF({ dataHora: toInputDateTime(o.dataHora), local: o.local, categoriaId: String(o.categoriaId), gravidade: o.gravidade, descricao: o.descricao, turnoId: String(o.turnoId) })
    setAlunos(o.alunos.map((x) => ({ alunoId: x.alunoId, nome: x.aluno.nomeCompleto, detalhe: `${x.aluno.numeroProcesso} · ${turmaNome(x.aluno.turma)}`, observacao: x.observacao ?? '' })))
    setParts(o.participantes.map((p) => ({ tipo: p.tipo, nome: p.nome, funcao: p.funcao, nota: p.nota ?? '' })))
  }, [existente.data])

  const adicionarAluno = (al: Aluno) => setAlunos((l) => (l.some((x) => x.alunoId === al.id) ? l : [...l, { alunoId: al.id, nome: al.nomeCompleto, detalhe: `${al.numeroProcesso} · ${turmaNome(al.turma)}`, observacao: '' }]))

  async function submeter(e: FormEvent) {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (!f.dataHora) er.dataHora = 'Indique a data e a hora em que aconteceu.'
    else if (new Date(f.dataHora).getTime() > Date.now() + 60000) er.dataHora = 'A data e a hora não podem estar no futuro.'
    if (!f.local.trim()) er.local = 'Indique o local onde aconteceu.'
    if (!f.categoriaId) er.categoriaId = 'Escolha a categoria.'
    if (!f.turnoId) er.turnoId = 'Escolha o turno.'
    if (f.descricao.trim().length < 10) er.descricao = 'Descreva o que aconteceu com mais detalhe (pelo menos 10 caracteres).'
    if (alunos.length === 0) er.alunos = 'Associe pelo menos um aluno à ocorrência.'
    const semNome = parts.findIndex((p) => !p.nome.trim())
    if (semNome >= 0) er.participantes = `Preencha o nome da pessoa n.º ${semNome + 1} ou retire-a da lista.`
    setErros(er)
    if (Object.keys(er).length) { setMsg('Há campos por corrigir. Veja as mensagens a vermelho.'); return }
    setA(true); setMsg('')
    const body = {
      dataHora: fromInputDateTime(f.dataHora), local: f.local, descricao: f.descricao, gravidade: f.gravidade,
      categoriaId: Number(f.categoriaId), turnoId: Number(f.turnoId),
      alunos: alunos.map((x) => ({ alunoId: x.alunoId, observacao: x.observacao })),
      participantes: parts.map((p) => ({ tipo: p.tipo, nome: p.nome, funcao: p.funcao, nota: p.nota })),
    }
    try {
      const r = edicao ? await patch<Ocorrencia>(`/ocorrencias/${id}`, body) : await post<Ocorrencia>('/ocorrencias', body)
      toast(edicao ? 'Ocorrência actualizada.' : 'Ocorrência registada.')
      nav(`/ocorrencias/${r.id}`)
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }

  if (edicao && existente.loading && !existente.data) return <Loading />
  if (edicao && existente.error) return <ErrorBox message={existente.error} onRetry={existente.reload} />

  return (
    <div className="page">
      <PageHeader title={edicao ? 'Editar ocorrência' : 'Registar ocorrência'} subtitle="Os campos com * são obrigatórios." actions={<Link className="btn btn-secondary" to={edicao ? `/ocorrencias/${id}` : '/ocorrencias'}>Cancelar</Link>} />
      <form onSubmit={(e) => void submeter(e)} noValidate>
        {msg && <Alert kind="error">{msg}</Alert>}
        <Card title="O que aconteceu">
          <div className="form-grid">
            <TextField label="Data e hora" type="datetime-local" value={f.dataHora} onChange={(v) => set('dataHora', v)} error={erros.dataHora} required />
            <TextField label="Local" value={f.local} onChange={(v) => set('local', v)} error={erros.local} required placeholder="Por exemplo: pátio, sala 12" />
            <SelectField label="Categoria" value={f.categoriaId} onChange={(v) => set('categoriaId', v)} error={erros.categoriaId} required placeholder="Escolha a categoria"
              options={(cats.data ?? []).filter((c) => c.activa || String(c.id) === f.categoriaId).map((c) => ({ value: c.id, label: c.nome }))} />
            <SelectField label="Gravidade" value={f.gravidade} onChange={(v) => set('gravidade', v)} options={opcoes(GRAVIDADE_LABEL)} required />
            {!user?.turnoId && <SelectField label="Turno" value={f.turnoId} onChange={(v) => set('turnoId', v)} error={erros.turnoId} required placeholder="Escolha o turno" options={(turnos.data ?? []).map((t) => ({ value: t.id, label: t.nome }))} />}
          </div>
          <TextAreaField label="Descrição detalhada" value={f.descricao} onChange={(v) => set('descricao', v)} error={erros.descricao} required rows={6}
            hint="Descreva o que aconteceu, quem esteve envolvido e como a situação terminou." />
        </Card>

        <Card title="Alunos envolvidos" className="mt">
          {erros.alunos && <p className="error-text" role="alert">{erros.alunos}</p>}
          {alunos.length === 0 ? <p className="muted">Ainda não há alunos associados. Procure e adicione abaixo (podem ser de turmas diferentes).</p> : (
            <ul className="sel-list">
              {alunos.map((x, i) => (
                <li className="sel-item" key={x.alunoId}>
                  <div className="sel-item-head">
                    <span><strong>{x.nome}</strong> <span className="muted">· {x.detalhe}</span></span>
                    <Button small variant="secondary" onClick={() => setAlunos((l) => l.filter((y) => y.alunoId !== x.alunoId))} aria-label={`Retirar ${x.nome}`}>Retirar</Button>
                  </div>
                  <TextField label={`Observação sobre ${x.nome} (opcional)`} value={x.observacao} onChange={(v) => setAlunos((l) => l.map((y, j) => (j === i ? { ...y, observacao: v } : y)))} placeholder="Por exemplo: iniciou a discussão" />
                </li>
              ))}
            </ul>
          )}
          <AlunoPicker onPick={adicionarAluno} excluir={alunos.map((x) => x.alunoId)} label="Adicionar aluno" />
        </Card>

        <Card title="Testemunhas e intervenientes (opcional)" className="mt">
          {erros.participantes && <p className="error-text" role="alert">{erros.participantes}</p>}
          <ul className="sel-list">
            {parts.map((p, i) => {
              const up = (k: keyof PartSel, v: string) => setParts((l) => l.map((y, j) => (j === i ? { ...y, [k]: v } : y)))
              return (
                <li className="sel-item" key={i}>
                  <div className="sel-item-head"><strong>Pessoa n.º {i + 1}</strong><Button small variant="secondary" onClick={() => setParts((l) => l.filter((_, j) => j !== i))}>Retirar</Button></div>
                  <div className="form-grid">
                    <SelectField label="Tipo" value={p.tipo} onChange={(v) => up('tipo', v)} options={opcoes(TIPO_PARTICIPANTE_LABEL)} />
                    <TextField label="Nome" value={p.nome} onChange={(v) => up('nome', v)} required />
                    <SelectField label="Função" value={p.funcao} onChange={(v) => up('funcao', v)} options={opcoes(FUNCAO_LABEL)} />
                    <TextField label="Nota (opcional)" value={p.nota} onChange={(v) => up('nota', v)} />
                  </div>
                </li>
              )
            })}
          </ul>
          <Button variant="secondary" onClick={() => setParts((l) => [...l, { tipo: 'TESTEMUNHA', nome: '', funcao: 'PROFESSOR', nota: '' }])}>Adicionar testemunha ou interveniente</Button>
        </Card>

        <div className="form-actions">
          <Link className="btn btn-secondary" to={edicao ? `/ocorrencias/${id}` : '/ocorrencias'}>Cancelar</Link>
          <Button type="submit" disabled={a}>{a ? 'A guardar…' : edicao ? 'Guardar alterações' : 'Guardar ocorrência'}</Button>
        </div>
      </form>
    </div>
  )
}
