import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ESTADO_LABEL, ESTADO_TONE, fmtDate, isEmAtraso, opcoes } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import type { MedidaLinha, Pagina } from '../types'
import { Button, Card, Chip, EmptyState, ErrorBox, Loading, PageHeader, Pagination, SelectField, TableWrap } from '../ui/components'
import { EstadoModal } from './OcorrenciaDetalhe'

export default function Medidas() {
  usePageTitle('Medidas')
  const { pode } = useAuth()
  const [sp, setSp] = useSearchParams()
  const page = Number(sp.get('page') ?? 1) || 1
  const [grupo, setGrupo] = useState('porCumprir')
  const [estado, setEstado] = useState('')
  const [prazo, setPrazo] = useState('')
  const [alt, setAlt] = useState<MedidaLinha | null>(null)
  const { data, loading, error, reload } = useApi<Pagina<MedidaLinha>>('/medidas', { grupo: estado ? '' : grupo === 'todas' ? '' : grupo, estado, prazo, page, pageSize: 10 })

  const irParaPagina = (p: number) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n) }
  useEffect(() => { if (page !== 1) irParaPagina(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grupo, estado, prazo])

  return (
    <div className="page">
      <PageHeader title="Medidas" subtitle="Acompanhe o cumprimento das medidas aplicadas aos alunos." />
      <section className="card" aria-label="Filtros">
        <div className="filtros">
          <SelectField label="Mostrar" value={grupo} onChange={(v) => { setGrupo(v); setEstado('') }} options={[{ value: 'porCumprir', label: 'Por cumprir (pendentes e em curso)' }, { value: 'todas', label: 'Todas' }]} />
          <SelectField label="Estado" value={estado} onChange={setEstado} placeholder="Qualquer" options={opcoes(ESTADO_LABEL)} />
          <SelectField label="Prazo" value={prazo} onChange={setPrazo} placeholder="Qualquer" options={[{ value: 'atraso', label: 'Em atraso' }, { value: 'semana', label: 'Termina em 7 dias' }]} />
        </div>
      </section>
      <Card className="mt">
        <div aria-live="polite">
          {error && <ErrorBox message={error} onRetry={reload} />}
          {loading && !data && <Loading />}
          {data && (data.items.length === 0 ? <EmptyState>Nenhuma medida encontrada com estes filtros.</EmptyState> : (
            <>
              <TableWrap caption="Lista de medidas">
                <thead><tr><th scope="col">Aluno</th><th scope="col">Medida</th><th scope="col">Prazo</th><th scope="col">Estado</th><th scope="col"><span className="sr-only">Acções</span></th></tr></thead>
                <tbody>
                  {data.items.map((m) => (
                    <tr key={m.id}>
                      <td><Link to={`/alunos/${m.aluno.id}`}>{m.aluno.nomeCompleto}</Link></td>
                      <td>{m.tipoMedida?.nome}<br /><span className="muted">{m.descricao.length > 80 ? `${m.descricao.slice(0, 80)}…` : m.descricao}</span></td>
                      <td>{fmtDate(m.prazo)}</td>
                      <td><Chip tone={ESTADO_TONE[m.estado]}>{ESTADO_LABEL[m.estado]}</Chip>{isEmAtraso(m) && <> <Chip tone="bad">Em atraso</Chip></>}</td>
                      <td>
                        <Link to={`/ocorrencias/${m.ocorrenciaId}`}>Ocorrência</Link>{' '}
                        {pode('COORDENADOR') && <Button small variant="secondary" onClick={() => setAlt(m)} aria-label={`Alterar estado da medida de ${m.aluno.nomeCompleto}`}>Alterar estado</Button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
              <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={irParaPagina} />
            </>
          ))}
        </div>
      </Card>
      {alt && <EstadoModal medida={alt} nomeAluno={alt.aluno.nomeCompleto} onClose={() => setAlt(null)} onSaved={() => { setAlt(null); reload() }} />}
    </div>
  )
}
