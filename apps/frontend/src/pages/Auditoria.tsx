import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fmtDateTime } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import type { Pagina, RegistoAuditoria } from '../types'
import { Card, EmptyState, ErrorBox, Loading, PageHeader, Pagination, SelectField, TableWrap } from '../ui/components'

const ACCAO = { CRIAR: 'Criou', ALTERAR: 'Alterou', ANULAR: 'Anulou' } as const
const ENTIDADE = { OCORRENCIA: 'ocorrência', MEDIDA: 'medida' } as const

export default function Auditoria() {
  usePageTitle('Auditoria')
  const [sp, setSp] = useSearchParams()
  const page = Number(sp.get('page') ?? 1) || 1
  const [entidade, setEntidade] = useState('')
  const { data, loading, error, reload } = useApi<Pagina<RegistoAuditoria>>('/auditoria', { entidade, page, pageSize: 15 })
  const irParaPagina = (p: number) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n) }
  useEffect(() => { if (page !== 1) irParaPagina(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entidade])
  return (
    <div className="page">
      <PageHeader title="Registo de auditoria" subtitle="Quem criou, alterou ou anulou ocorrências e medidas, e quando." />
      <section className="card" aria-label="Filtro"><SelectField label="Mostrar" value={entidade} onChange={setEntidade} options={[{ value: '', label: 'Ocorrências e medidas' }, { value: 'OCORRENCIA', label: 'Só ocorrências' }, { value: 'MEDIDA', label: 'Só medidas' }]} /></section>
      <Card className="mt">
        {error && <ErrorBox message={error} onRetry={reload} />}
        {loading && !data && <Loading />}
        {data && (data.items.length === 0 ? <EmptyState>Sem registos.</EmptyState> : (
          <>
            <TableWrap caption="Registos de auditoria">
              <thead><tr><th scope="col">Data e hora</th><th scope="col">Utilizador</th><th scope="col">Acção</th><th scope="col">Registo</th></tr></thead>
              <tbody>
                {data.items.map((r) => (
                  <tr key={r.id}>
                    <td>{fmtDateTime(r.dataHora)}</td>
                    <td>{r.utilizador.nome}</td>
                    <td>{ACCAO[r.accao]}</td>
                    <td>{r.entidade === 'OCORRENCIA' ? <Link to={`/ocorrencias/${r.entidadeId}`}>Ocorrência n.º {r.entidadeId}</Link> : `Medida n.º ${r.entidadeId}`}<span className="sr-only"> ({ENTIDADE[r.entidade]})</span></td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={irParaPagina} />
          </>
        ))}
      </Card>
    </div>
  )
}
