import { useState } from 'react'
import { addDaysISO, fmtDate, todayISO } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import type { RelatorioTurmas } from '../types'
import { Button, Card, EmptyState, ErrorBox, Loading, PageHeader, TableWrap, TextField } from '../ui/components'

export default function Relatorios() {
  usePageTitle('Relatórios')
  const [de, setDe] = useState(addDaysISO(-90))
  const [ate, setAte] = useState(todayISO())
  const { data, loading, error, reload } = useApi<RelatorioTurmas>('/relatorios/ocorrencias-por-turma', { de, ate })
  const colunas = data ? data.categorias.filter((c) => data.linhas.some((l) => l.porCategoria[c])) : []
  const totalCat = (c: string) => (data?.linhas ?? []).reduce((s, l) => s + (l.porCategoria[c] ?? 0), 0)
  const periodoInvalido = !!de && !!ate && de > ate

  return (
    <div className="page">
      <PageHeader title="Relatório de ocorrências por turma" subtitle="Total de ocorrências por turma e por categoria, no período escolhido."
        actions={<Button className="no-print" variant="secondary" onClick={() => window.print()} disabled={!data}>Imprimir ou guardar em PDF</Button>} />
      <section className="card no-print" aria-label="Período">
        <div className="filtros">
          <TextField label="De" type="date" value={de} onChange={setDe} />
          <TextField label="Até" type="date" value={ate} onChange={setAte} error={periodoInvalido ? 'A data final não pode ser anterior à inicial.' : undefined} />
        </div>
      </section>
      <Card className="mt" title={`Período: ${fmtDate(de)} a ${fmtDate(ate)}`}>
        {error && <ErrorBox message={error} onRetry={reload} />}
        {loading && !data && <Loading />}
        {data && (data.linhas.length === 0 ? <EmptyState>Não há ocorrências neste período.</EmptyState> : (
          <TableWrap caption="Ocorrências por turma e por categoria">
            <thead><tr><th scope="col">Turma</th>{colunas.map((c) => <th scope="col" className="num" key={c}>{c}</th>)}<th scope="col" className="num">Total</th></tr></thead>
            <tbody>
              {data.linhas.map((l) => (
                <tr key={l.turmaId}><th scope="row">{l.turma}</th>{colunas.map((c) => <td className="num" key={c}>{l.porCategoria[c] ?? 0}</td>)}<td className="num"><strong>{l.total}</strong></td></tr>
              ))}
            </tbody>
            <tfoot><tr><th scope="row">Ocorrências no período</th>{colunas.map((c) => <td className="num" key={c}>{totalCat(c)}</td>)}<td className="num">{data.total}</td></tr></tfoot>
          </TableWrap>
        ))}
        {data && data.linhas.length > 0 && <p className="muted" style={{ marginTop: 10 }}>Uma ocorrência com alunos de turmas diferentes conta uma vez em cada turma. O total do período conta cada ocorrência uma só vez.</p>}
      </Card>
    </div>
  )
}
