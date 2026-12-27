import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/errors'
import {
  ESTADO_LABEL, ESTADO_TONE, GRAVIDADE_LABEL, GRAVIDADE_TONE, MEIO_LABEL, errorMessage, fmtDate, fmtDateTime,
  fromInputDateTime, isEmAtraso, nowInputDateTime, opcoes,
} from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import { post } from '../lib/http'
import type { Aluno, Contacto, Encarregado, MeioContacto, Ocorrencia, Pagina } from '../types'
import {
  Alert, Button, Card, Chip, EmptyState, ErrorBox, Loading, Modal, PageHeader, SelectField, TextAreaField, TextField, turmaNome,
} from '../ui/components'
import { useToast } from '../ui/Toast'
import { AlunoFormModal } from './Alunos'

interface Historico { ocorrencias: Ocorrencia[]; contactos: Contacto[] }

function AssociarEncarregado({ aluno, onClose, onSaved }: { aluno: Aluno; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const lista = useApi<Pagina<Encarregado>>('/encarregados', { pageSize: 100 })
  const [modo, setModo] = useState('existente')
  const [f, setF] = useState({ encarregadoId: '', nomeCompleto: '', telefone: '', parentesco: '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const jaAssociados = (aluno.encarregados ?? []).map((x) => x.encarregadoId)
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))

  async function gravar() {
    const e: Record<string, string> = {}
    if (modo === 'existente' && !f.encarregadoId) e.encarregadoId = 'Escolha o encarregado.'
    if (modo === 'novo' && !f.nomeCompleto.trim()) e.nomeCompleto = 'Preencha o nome do encarregado.'
    if (modo === 'novo' && !f.telefone.trim()) e.telefone = 'Preencha o telefone.'
    if (!f.parentesco.trim()) e.parentesco = 'Indique o parentesco (por exemplo, pai, mãe ou tio).'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      await post(`/alunos/${aluno.id}/encarregados`, modo === 'existente'
        ? { encarregadoId: Number(f.encarregadoId), parentesco: f.parentesco }
        : { nomeCompleto: f.nomeCompleto, telefone: f.telefone, parentesco: f.parentesco })
      toast('Encarregado associado ao aluno.')
      onSaved()
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }

  return (
    <Modal title="Associar encarregado de educação" onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Associar'}</Button></>}>
      {msg && <Alert kind="error">{msg}</Alert>}
      <SelectField label="Encarregado" value={modo} onChange={setModo} options={[{ value: 'existente', label: 'Escolher um encarregado já registado' }, { value: 'novo', label: 'Registar um encarregado novo' }]} />
      {modo === 'existente' ? (
        <SelectField label="Encarregado registado" value={f.encarregadoId} onChange={(v) => set('encarregadoId', v)} error={erros.encarregadoId} required placeholder="Escolha o encarregado"
          options={(lista.data?.items ?? []).filter((x) => !jaAssociados.includes(x.id)).map((x) => ({ value: x.id, label: `${x.nomeCompleto} · ${x.telefone}` }))} />
      ) : (
        <>
          <TextField label="Nome completo do encarregado" value={f.nomeCompleto} onChange={(v) => set('nomeCompleto', v)} error={erros.nomeCompleto} required />
          <TextField label="Telefone" type="tel" value={f.telefone} onChange={(v) => set('telefone', v)} error={erros.telefone} required />
        </>
      )}
      <TextField label="Parentesco" value={f.parentesco} onChange={(v) => set('parentesco', v)} error={erros.parentesco} required hint="Por exemplo: pai, mãe, tio." />
    </Modal>
  )
}

export function ContactoModal({ aluno, ocorrencias, ocorrenciaId, onClose, onSaved }: { aluno: Aluno; ocorrencias?: { id: number; dataHora: string; categoria?: { nome: string } }[]; ocorrenciaId?: number; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const encs = aluno.encarregados ?? []
  const [f, setF] = useState({ alunoEncarregadoId: encs.length === 1 ? String(encs[0].id) : '', dataHora: nowInputDateTime(), meio: 'TELEFONE' as MeioContacto, resumo: '', ocorrenciaId: ocorrenciaId ? String(ocorrenciaId) : '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))

  async function gravar() {
    const e: Record<string, string> = {}
    if (!f.alunoEncarregadoId) e.alunoEncarregadoId = 'Escolha o encarregado contactado.'
    if (!f.dataHora) e.dataHora = 'Indique a data e a hora do contacto.'
    if (!f.resumo.trim()) e.resumo = 'Resuma o que foi dito no contacto.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      await post('/contactos', { alunoEncarregadoId: Number(f.alunoEncarregadoId), dataHora: fromInputDateTime(f.dataHora), meio: f.meio, resumo: f.resumo, ocorrenciaId: f.ocorrenciaId ? Number(f.ocorrenciaId) : undefined })
      toast('Contacto registado.')
      onSaved()
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }

  return (
    <Modal title={`Registar contacto com o encarregado de ${aluno.nomeCompleto}`} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a || encs.length === 0}>{a ? 'A guardar…' : 'Guardar contacto'}</Button></>}>
      {encs.length === 0 && <Alert kind="warn">Este aluno ainda não tem encarregado associado. Associe um encarregado na ficha do aluno.</Alert>}
      {msg && <Alert kind="error">{msg}</Alert>}
      <SelectField label="Encarregado contactado" value={f.alunoEncarregadoId} onChange={(v) => set('alunoEncarregadoId', v)} error={erros.alunoEncarregadoId} required placeholder="Escolha o encarregado"
        options={encs.map((x) => ({ value: x.id, label: `${x.encarregado.nomeCompleto} (${x.parentesco})` }))} />
      <div className="form-grid">
        <TextField label="Data e hora" type="datetime-local" value={f.dataHora} onChange={(v) => set('dataHora', v)} error={erros.dataHora} required />
        <SelectField label="Meio de contacto" value={f.meio} onChange={(v) => set('meio', v)} options={opcoes(MEIO_LABEL)} required />
      </div>
      {ocorrencias && ocorrencias.length > 0 && (
        <SelectField label="Ocorrência que motivou o contacto" value={f.ocorrenciaId} onChange={(v) => set('ocorrenciaId', v)} placeholder="Nenhuma (contacto geral)"
          options={ocorrencias.map((o) => ({ value: o.id, label: `${fmtDateTime(o.dataHora)} · ${o.categoria?.nome ?? 'Ocorrência'}` }))} />
      )}
      <TextAreaField label="Resumo do contacto" value={f.resumo} onChange={(v) => set('resumo', v)} error={erros.resumo} required rows={4} />
    </Modal>
  )
}

export default function AlunoFicha() {
  const { id } = useParams()
  const { pode } = useAuth()
  const aluno = useApi<Aluno>(`/alunos/${id}`)
  const hist = useApi<Historico>(`/alunos/${id}/historico`)
  const [dlg, setDlg] = useState<'editar' | 'encarregado' | 'contacto' | null>(null)
  usePageTitle(aluno.data ? `Ficha de ${aluno.data.nomeCompleto}` : 'Ficha do aluno')

  const recarregar = () => { aluno.reload(); hist.reload(); setDlg(null) }
  if (aluno.loading && !aluno.data) return <Loading />
  if (aluno.error || !aluno.data) return <ErrorBox message={aluno.error ?? 'Aluno não encontrado.'} onRetry={aluno.reload} />
  const a = aluno.data
  const podeEditar = pode('ADMINISTRADOR', 'COORDENADOR')
  const podeContactar = pode('COORDENADOR')

  type Evento = { tipo: 'oc'; data: string; oc: Ocorrencia } | { tipo: 'ct'; data: string; ct: Contacto }
  const eventos: Evento[] = [
    ...(hist.data?.ocorrencias ?? []).map((oc): Evento => ({ tipo: 'oc', data: oc.dataHora, oc })),
    ...(hist.data?.contactos ?? []).filter((c) => !c.ocorrenciaId).map((ct): Evento => ({ tipo: 'ct', data: ct.dataHora, ct })),
  ].sort((x, y) => y.data.localeCompare(x.data))
  const contactosDa = (ocId: number) => (hist.data?.contactos ?? []).filter((c) => c.ocorrenciaId === ocId)

  return (
    <div className="page">
      <PageHeader title={a.nomeCompleto}
        subtitle={<>N.º {a.numeroProcesso} · {turmaNome(a.turma)} · {a.turma?.anoLectivo} · nascimento {fmtDate(a.dataNascimento)} {!a.activo && <Chip>Desactivado</Chip>}</>}
        actions={<>
          <Link className="btn btn-secondary" to="/alunos">Voltar à lista</Link>
          {podeEditar && <Button variant="secondary" onClick={() => setDlg('editar')}>Editar dados</Button>}
        </>} />

      <div className="grid grid-3-2" style={{ alignItems: 'start' }}>
        <div>
          <Card title="Histórico do aluno" actions={<span className="muted">Mais recente primeiro</span>}>
            {hist.error && <ErrorBox message={hist.error} onRetry={hist.reload} />}
            {hist.loading && !hist.data && <Loading />}
            {hist.data && (eventos.length === 0 ? <EmptyState>Este aluno não tem ocorrências nem contactos registados.</EmptyState> : (
              <ol className="linha">
                {eventos.map((e) => e.tipo === 'oc' ? (
                  <li key={`o${e.oc.id}`}>
                    <div className="ev">
                      <div className="ev-head">
                        <strong>{fmtDateTime(e.oc.dataHora)}</strong>
                        <Chip>{e.oc.categoria?.nome}</Chip>
                        <Chip tone={GRAVIDADE_TONE[e.oc.gravidade]}>{GRAVIDADE_LABEL[e.oc.gravidade]}</Chip>
                        {e.oc.anulada && <Chip tone="muted">Anulada</Chip>}
                      </div>
                      <p>{e.oc.descricao.length > 200 ? `${e.oc.descricao.slice(0, 200)}…` : e.oc.descricao}</p>
                      {e.oc.alunos[0]?.observacao && <p className="muted">Envolvimento deste aluno: {e.oc.alunos[0].observacao}</p>}
                      {(e.oc.alunos[0]?.medidas ?? []).map((m) => (
                        <div className="medida" key={m.id}>
                          <div className="medida-head">
                            <span><strong>{m.tipoMedida?.nome}</strong> · prazo {fmtDate(m.prazo)}</span>
                            <span><Chip tone={ESTADO_TONE[m.estado]}>{ESTADO_LABEL[m.estado]}</Chip>{isEmAtraso(m) && <> <Chip tone="bad">Em atraso</Chip></>}</span>
                          </div>
                          <p className="muted">{m.descricao}</p>
                        </div>
                      ))}
                      <p className="muted" style={{ marginTop: 8 }}>
                        {contactosDa(e.oc.id).length > 0
                          ? <>Encarregado contactado em {fmtDateTime(contactosDa(e.oc.id)[0].dataHora)} ({MEIO_LABEL[contactosDa(e.oc.id)[0].meio].toLowerCase()}).</>
                          : 'Encarregado ainda não contactado por causa desta ocorrência.'}
                        {' '}<Link to={`/ocorrencias/${e.oc.id}`}>Abrir ocorrência</Link>
                      </p>
                    </div>
                  </li>
                ) : (
                  <li key={`c${e.ct.id}`}>
                    <div className="ev">
                      <div className="ev-head"><strong>{fmtDateTime(e.ct.dataHora)}</strong><Chip tone="info">Contacto com o encarregado</Chip></div>
                      <p>{e.ct.resumo}</p>
                      <p className="muted">{e.ct.alunoEncarregado?.encarregado.nomeCompleto} · {MEIO_LABEL[e.ct.meio]} · registado por {e.ct.registadoPor?.nome}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ))}
          </Card>
        </div>

        <Card title="Encarregados de educação" actions={podeEditar && <Button small variant="secondary" onClick={() => setDlg('encarregado')}>Associar</Button>}>
          {(a.encarregados ?? []).length === 0 ? <EmptyState>Sem encarregado associado.</EmptyState> : (
            <ul className="lista-simples">
              {(a.encarregados ?? []).map((x) => (
                <li key={x.id}><strong>{x.encarregado.nomeCompleto}</strong> <span className="muted">({x.parentesco})</span><br /><a href={`tel:${x.encarregado.telefone}`}>{x.encarregado.telefone}</a></li>
              ))}
            </ul>
          )}
          {podeContactar && <Button className="mt" variant="secondary" onClick={() => setDlg('contacto')}>Registar contacto</Button>}
        </Card>
      </div>

      {dlg === 'editar' && <AlunoFormModal aluno={a} onClose={() => setDlg(null)} onSaved={recarregar} />}
      {dlg === 'encarregado' && <AssociarEncarregado aluno={a} onClose={() => setDlg(null)} onSaved={recarregar} />}
      {dlg === 'contacto' && <ContactoModal aluno={a} ocorrencias={(hist.data?.ocorrencias ?? []).filter((o) => !o.anulada)} onClose={() => setDlg(null)} onSaved={recarregar} />}
    </div>
  )
}
