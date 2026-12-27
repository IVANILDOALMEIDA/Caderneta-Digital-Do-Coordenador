import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ApiError } from '../lib/errors'
import {
  ESTADO_LABEL, ESTADO_TONE, FUNCAO_LABEL, GRAVIDADE_LABEL, GRAVIDADE_TONE, MEIO_LABEL, TIPO_PARTICIPANTE_LABEL, errorMessage, fmtDate,
  fmtDateTime, isEmAtraso, opcoes, todayISO,
} from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import { patch, post } from '../lib/http'
import type { Aluno, EstadoMedida, Medida, Ocorrencia, OcorrenciaAluno, TipoMedida } from '../types'
import { Alert, Button, Card, Chip, EmptyState, ErrorBox, Loading, Modal, PageHeader, SelectField, TextAreaField, TextField, turmaNome } from '../ui/components'
import { useToast } from '../ui/Toast'
import { ContactoModal } from './AlunoFicha'

function MedidaModal({ oa, onClose, onSaved }: { oa: OcorrenciaAluno; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const tipos = useApi<TipoMedida[]>('/tipos-medida')
  const [f, setF] = useState({ tipoMedidaId: '', descricao: '', dataAplicacao: todayISO(), prazo: '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))
  async function gravar() {
    const e: Record<string, string> = {}
    if (!f.tipoMedidaId) e.tipoMedidaId = 'Escolha o tipo de medida.'
    if (!f.descricao.trim()) e.descricao = 'Descreva a medida ou a decisão tomada.'
    if (!f.dataAplicacao) e.dataAplicacao = 'Indique a data de aplicação.'
    if (f.prazo && f.prazo < f.dataAplicacao) e.prazo = 'O prazo não pode ser anterior à data de aplicação.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      await post(`/ocorrencia-alunos/${oa.id}/medidas`, { tipoMedidaId: Number(f.tipoMedidaId), descricao: f.descricao, dataAplicacao: f.dataAplicacao, prazo: f.prazo || undefined })
      toast('Medida registada.')
      onSaved()
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }
  return (
    <Modal title={`Nova medida para ${oa.aluno.nomeCompleto}`} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Guardar medida'}</Button></>}>
      {msg && <Alert kind="error">{msg}</Alert>}
      <SelectField label="Tipo de medida" value={f.tipoMedidaId} onChange={(v) => set('tipoMedidaId', v)} error={erros.tipoMedidaId} required placeholder="Escolha o tipo"
        options={(tipos.data ?? []).filter((t) => t.activo).map((t) => ({ value: t.id, label: t.nome }))} />
      <TextAreaField label="Descrição / decisão" value={f.descricao} onChange={(v) => set('descricao', v)} error={erros.descricao} required rows={4} />
      <div className="form-grid">
        <TextField label="Data de aplicação" type="date" value={f.dataAplicacao} onChange={(v) => set('dataAplicacao', v)} error={erros.dataAplicacao} required />
        <TextField label="Prazo para cumprir (opcional)" type="date" value={f.prazo} onChange={(v) => set('prazo', v)} error={erros.prazo} />
      </div>
    </Modal>
  )
}

export function EstadoModal({ medida, nomeAluno, onClose, onSaved }: { medida: Medida; nomeAluno: string; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const [estado, setEstado] = useState('')
  const [nota, setNota] = useState('')
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  async function gravar() {
    const e: Record<string, string> = {}
    if (!estado) e.estado = 'Escolha o novo estado.'
    if ((estado === 'NAO_CUMPRIDA' || estado === 'CANCELADA') && !nota.trim()) e.nota = 'Explique o motivo numa nota.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      await patch(`/medidas/${medida.id}/estado`, { estado: estado as EstadoMedida, nota: nota || undefined })
      toast('Estado da medida actualizado.')
      onSaved()
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }
  return (
    <Modal title="Alterar estado da medida" onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Guardar estado'}</Button></>}>
      <p><strong>{medida.tipoMedida?.nome}</strong> · {nomeAluno}<br />Estado actual: <Chip tone={ESTADO_TONE[medida.estado]}>{ESTADO_LABEL[medida.estado]}</Chip></p>
      {msg && <Alert kind="error">{msg}</Alert>}
      <SelectField label="Novo estado" value={estado} onChange={setEstado} error={erros.estado} required placeholder="Escolha o estado"
        options={opcoes(ESTADO_LABEL).filter((o) => o.value !== medida.estado)} />
      <TextAreaField label="Nota (opcional; obrigatória se a medida não for cumprida ou for cancelada)" value={nota} onChange={setNota} error={erros.nota} rows={3} />
    </Modal>
  )
}

function AnularModal({ id, onClose, onSaved }: { id: number; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const [motivo, setMotivo] = useState('')
  const [erro, setErro] = useState('')
  const [a, setA] = useState(false)
  async function gravar() {
    if (!motivo.trim()) { setErro('Escreva o motivo da anulação.'); return }
    setA(true)
    try {
      await post(`/ocorrencias/${id}/anular`, { motivo })
      toast('Ocorrência anulada. O registo é mantido para auditoria.')
      onSaved()
    } catch (err) { setErro(errorMessage(err)) } finally { setA(false) }
  }
  return (
    <Modal title="Anular ocorrência" onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button variant="danger" onClick={() => void gravar()} disabled={a}>{a ? 'A anular…' : 'Anular ocorrência'}</Button></>}>
      <Alert kind="warn">A ocorrência não é apagada: fica marcada como anulada e continua visível para auditoria. Esta acção não pode ser desfeita.</Alert>
      <TextAreaField label="Motivo da anulação" value={motivo} onChange={setMotivo} error={erro} required rows={3} />
    </Modal>
  )
}

export default function OcorrenciaDetalhe() {
  const { id } = useParams()
  const { pode } = useAuth()
  const { data: o, loading, error, reload } = useApi<Ocorrencia>(`/ocorrencias/${id}`)
  const [dlg, setDlg] = useState<null | { t: 'medida'; oa: OcorrenciaAluno } | { t: 'estado'; m: Medida; nome: string } | { t: 'anular' } | { t: 'contacto'; oa: OcorrenciaAluno }>(null)
  usePageTitle(o ? `Ocorrência de ${fmtDateTime(o.dataHora)}` : 'Ocorrência')
  const fechar = () => setDlg(null)
  const gravado = () => { setDlg(null); reload() }

  if (loading && !o) return <Loading />
  if (error || !o) return <ErrorBox message={error ?? 'Ocorrência não encontrada.'} onRetry={reload} />
  const editavel = pode('COORDENADOR') && !o.anulada
  const alunoDoContacto = dlg && dlg.t === 'contacto' ? dlg.oa : null

  return (
    <div className="page">
      <PageHeader title={`Ocorrência de ${fmtDateTime(o.dataHora)}`}
        subtitle={<><Chip>{o.categoria?.nome}</Chip> <Chip tone={GRAVIDADE_TONE[o.gravidade]}>{GRAVIDADE_LABEL[o.gravidade]}</Chip> {o.anulada && <Chip tone="muted">Anulada</Chip>}</>}
        actions={<>
          <Link className="btn btn-secondary" to="/ocorrencias">Voltar à lista</Link>
          {editavel && <Link className="btn btn-secondary" to={`/ocorrencias/${o.id}/editar`}>Editar</Link>}
          {editavel && <Button variant="danger" onClick={() => setDlg({ t: 'anular' })}>Anular</Button>}
        </>} />

      {o.anulada && <Alert kind="warn">Ocorrência anulada em {o.anuladaEm ? fmtDateTime(o.anuladaEm) : '—'}. Motivo: {o.motivoAnulacao}</Alert>}

      <div className="grid grid-3-2" style={{ alignItems: 'start' }}>
        <div>
          <Card title="Descrição">
            <dl className="dl">
              <dt>Local</dt><dd>{o.local}</dd>
              <dt>Turno</dt><dd>{o.turno?.nome}</dd>
              <dt>Registada por</dt><dd>{o.registadaPor?.nome}</dd>
            </dl>
            <p style={{ marginTop: 12, whiteSpace: 'pre-wrap' }}>{o.descricao}</p>
          </Card>

          <Card title="Alunos envolvidos e medidas" className="mt">
            {o.alunos.map((oa) => (
              <div key={oa.id} className="sel-item" style={{ marginBottom: 12 }}>
                <div className="sel-item-head">
                  <span><Link to={`/alunos/${oa.alunoId}`}><strong>{oa.aluno.nomeCompleto}</strong></Link> <span className="muted">· {turmaNome(oa.aluno.turma)}</span></span>
                  <span>
                    {editavel && <Button small variant="secondary" onClick={() => setDlg({ t: 'medida', oa })}>Adicionar medida</Button>}{' '}
                    {pode('COORDENADOR') && <Button small variant="secondary" onClick={() => setDlg({ t: 'contacto', oa })}>Registar contacto</Button>}
                  </span>
                </div>
                {oa.observacao && <p className="muted">Envolvimento: {oa.observacao}</p>}
                {oa.medidas.length === 0 ? <p className="muted">Sem medidas registadas.</p> : oa.medidas.map((m) => (
                  <div className="medida" key={m.id}>
                    <div className="medida-head">
                      <span><strong>{m.tipoMedida?.nome}</strong> <span className="muted">· aplicada em {fmtDate(m.dataAplicacao)} · prazo {fmtDate(m.prazo)}</span></span>
                      <span><Chip tone={ESTADO_TONE[m.estado]}>{ESTADO_LABEL[m.estado]}</Chip>{isEmAtraso(m) && <> <Chip tone="bad">Em atraso</Chip></>}{' '}
                        {editavel && <Button small variant="secondary" onClick={() => setDlg({ t: 'estado', m, nome: oa.aluno.nomeCompleto })} aria-label={`Alterar estado da medida ${m.tipoMedida?.nome} de ${oa.aluno.nomeCompleto}`}>Alterar estado</Button>}
                      </span>
                    </div>
                    <p>{m.descricao}</p>
                    {m.historico && m.historico.length > 0 && (
                      <details>
                        <summary>Histórico de estados ({m.historico.length})</summary>
                        <ul className="hist">
                          {m.historico.map((h) => (
                            <li key={h.id}>{fmtDateTime(h.alteradoEm)}: {h.estadoAnterior ? `${ESTADO_LABEL[h.estadoAnterior]} → ` : ''}{ESTADO_LABEL[h.estadoNovo]} · {h.alteradoPor.nome}{h.nota ? ` · ${h.nota}` : ''}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </Card>
        </div>

        <div>
          <Card title="Testemunhas e intervenientes">
            {o.participantes.length === 0 ? <EmptyState>Sem testemunhas nem intervenientes registados.</EmptyState> : (
              <ul className="lista-simples">
                {o.participantes.map((p) => (
                  <li key={p.id}><strong>{p.nome}</strong> <Chip tone="info">{TIPO_PARTICIPANTE_LABEL[p.tipo]}</Chip><br /><span className="muted">{FUNCAO_LABEL[p.funcao]}{p.nota ? ` · ${p.nota}` : ''}</span></li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Contactos com encarregados" className="mt">
            {(o.contactos ?? []).length === 0 ? <EmptyState>Nenhum encarregado foi contactado por causa desta ocorrência.</EmptyState> : (
              <ul className="lista-simples">
                {(o.contactos ?? []).map((c) => (
                  <li key={c.id}><strong>{c.alunoEncarregado?.encarregado.nomeCompleto}</strong> <span className="muted">· {MEIO_LABEL[c.meio]} · {fmtDateTime(c.dataHora)}</span><br />{c.resumo}</li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {dlg?.t === 'medida' && <MedidaModal oa={dlg.oa} onClose={fechar} onSaved={gravado} />}
      {dlg?.t === 'estado' && <EstadoModal medida={dlg.m} nomeAluno={dlg.nome} onClose={fechar} onSaved={gravado} />}
      {dlg?.t === 'anular' && <AnularModal id={o.id} onClose={fechar} onSaved={gravado} />}
      {alunoDoContacto && <AlunoContacto alunoId={alunoDoContacto.alunoId} ocorrenciaId={o.id} onClose={fechar} onSaved={gravado} />}
    </div>
  )
}

function AlunoContacto({ alunoId, ocorrenciaId, onClose, onSaved }: { alunoId: number; ocorrenciaId: number; onClose: () => void; onSaved: () => void }) {
  const al = useApi<Aluno>(`/alunos/${alunoId}`)
  if (al.loading && !al.data) return <Modal title="Registar contacto" onClose={onClose}><Loading /></Modal>
  if (!al.data) return <Modal title="Registar contacto" onClose={onClose}><ErrorBox message={al.error ?? 'Aluno não encontrado.'} onRetry={al.reload} /></Modal>
  return <ContactoModal aluno={al.data} ocorrenciaId={ocorrenciaId} onClose={onClose} onSaved={onSaved} />
}
