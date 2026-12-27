import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ESTADO_LABEL, GRAVIDADE_LABEL, GRAVIDADE_TONE, fmtDateTime, opcoes } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import type { Aluno, Categoria, OcorrenciaResumo, Pagina, Turma, Turno } from '../types'
import {
  AlunoPicker, Button, Card, Chip, EmptyState, ErrorBox, Loading, PageHeader, Pagination, SelectField, TableWrap, TextField, turmaNome,
} from '../ui/components'

export default function Ocorrencias() {
  usePageTitle('Ocorrências')
  const { pode, user } = useAuth()
  const [sp, setSp] = useSearchParams()
  const page = Number(sp.get('page') ?? 1) || 1
  const [f, setF] = useState({ de: '', ate: '', turnoId: '', turmaId: '', categoriaId: '', gravidade: '', estadoMedida: '', incluirAnuladas: '' })
  const [aluno, setAluno] = useState<Aluno | null>(null)
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }))

  const turnos = useApi<Turno[]>('/turnos')
  const turmas = useApi<Turma[]>('/turmas')
  const cats = useApi<Categoria[]>('/categorias')
  const { data, loading, error, reload } = useApi<Pagina<OcorrenciaResumo>>('/ocorrencias', { ...f, alunoId: aluno?.id, page, pageSize: 10 })

  const irParaPagina = (p: number) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n) }
  useEffect(() => { if (page !== 1) irParaPagina(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, aluno])

  const limpar = () => { setF({ de: '', ate: '', turnoId: '', turmaId: '', categoriaId: '', gravidade: '', estadoMedida: '', incluirAnuladas: '' }); setAluno(null) }
  const estados = opcoes(ESTADO_LABEL)

  return (
    <div className="page">
      <PageHeader title="Ocorrências"
        subtitle={user?.perfil === 'COORDENADOR' ? `Ocorrências do turno ${user.turno?.nome ?? ''}.` : 'Consulta de todas as ocorrências (só leitura).'}
        actions={pode('COORDENADOR') ? <Link className="btn btn-primary" to="/ocorrencias/nova">Nova ocorrência</Link> : undefined} />

      <section className="card" aria-label="Filtros">
        <div className="filtros">
          <TextField label="De (data)" type="date" value={f.de} onChange={(v) => set('de', v)} />
          <TextField label="Até (data)" type="date" value={f.ate} onChange={(v) => set('ate', v)} />
          {pode('DIRECCAO') && <SelectField label="Turno" value={f.turnoId} onChange={(v) => set('turnoId', v)} placeholder="Todos" options={(turnos.data ?? []).map((t) => ({ value: t.id, label: t.nome }))} />}
          <SelectField label="Turma do aluno" value={f.turmaId} onChange={(v) => set('turmaId', v)} placeholder="Todas" options={(turmas.data ?? []).map((t) => ({ value: t.id, label: turmaNome(t) }))} />
          <SelectField label="Categoria" value={f.categoriaId} onChange={(v) => set('categoriaId', v)} placeholder="Todas" options={(cats.data ?? []).map((t) => ({ value: t.id, label: t.nome }))} />
          <SelectField label="Gravidade" value={f.gravidade} onChange={(v) => set('gravidade', v)} placeholder="Todas" options={opcoes(GRAVIDADE_LABEL)} />
          <SelectField label="Estado de uma medida" value={f.estadoMedida} onChange={(v) => set('estadoMedida', v)} placeholder="Qualquer" options={estados} />
          <SelectField label="Anuladas" value={f.incluirAnuladas} onChange={(v) => set('incluirAnuladas', v)} options={[{ value: '', label: 'Ocultar anuladas' }, { value: 'true', label: 'Mostrar também' }]} />
        </div>
        {aluno ? (
          <p>Aluno: <Chip tone="info">{aluno.nomeCompleto}</Chip> <Button small variant="ghost" onClick={() => setAluno(null)}>Remover filtro de aluno</Button></p>
        ) : (
          <details><summary>Filtrar por aluno</summary><AlunoPicker onPick={setAluno} label="Aluno" /></details>
        )}
        <Button variant="ghost" small onClick={limpar}>Limpar filtros</Button>
      </section>

      <Card className="mt">
        <div aria-live="polite">
          {error && <ErrorBox message={error} onRetry={reload} />}
          {loading && !data && <Loading />}
          {data && (data.items.length === 0 ? <EmptyState>Nenhuma ocorrência encontrada com estes filtros.</EmptyState> : (
            <>
              <TableWrap caption="Lista de ocorrências">
                <thead><tr><th scope="col">Data e hora</th><th scope="col">Categoria</th><th scope="col">Gravidade</th><th scope="col">Alunos</th><th scope="col">Local</th><th scope="col">Medidas</th><th scope="col"><span className="sr-only">Acções</span></th></tr></thead>
                <tbody>
                  {data.items.map((o) => (
                    <tr key={o.id}>
                      <td>{fmtDateTime(o.dataHora)}{o.anulada && <> <Chip>Anulada</Chip></>}</td>
                      <td>{o.categoria.nome}</td>
                      <td><Chip tone={GRAVIDADE_TONE[o.gravidade]}>{GRAVIDADE_LABEL[o.gravidade]}</Chip></td>
                      <td>{o.alunos.map((a) => a.nomeCompleto).join(', ')}</td>
                      <td>{o.local}</td>
                      <td>{o.totalMedidas === 0 ? <span className="muted">Sem medidas</span> : <>{o.medidasPorCumprir} por cumprir de {o.totalMedidas}</>}</td>
                      <td><Link to={`/ocorrencias/${o.id}`} aria-label={`Abrir ocorrência de ${fmtDateTime(o.dataHora)}`}>Abrir</Link></td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
              <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={irParaPagina} />
            </>
          ))}
        </div>
      </Card>
    </div>
  )
}
