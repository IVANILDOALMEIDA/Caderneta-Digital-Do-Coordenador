import { Link } from 'react-router-dom'
import { fmtDateTime } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import { post } from '../lib/http'
import type { Notificacao } from '../types'
import { Button, Card, Chip, EmptyState, ErrorBox, Loading, PageHeader } from '../ui/components'
import { useToast } from '../ui/Toast'

export default function Notificacoes() {
  usePageTitle('Lembretes')
  const toast = useToast()
  const { data, loading, error, reload } = useApi<Notificacao[]>('/notificacoes')
  async function marcar(id: number) {
    try { await post(`/notificacoes/${id}/lida`); reload() } catch { toast('Não foi possível marcar como lido. Tente de novo.', 'error') }
  }
  return (
    <div className="page">
      <PageHeader title="Lembretes" subtitle="Reuniões próximas e medidas com prazo a terminar. Os lembretes aparecem só dentro da aplicação." />
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && <Loading />}
      {data && (data.length === 0 ? <EmptyState>Não tem lembretes.</EmptyState> : (
        <Card>
          <ul className="lista-simples">
            {data.map((n) => (
              <li key={n.id} className={`lembrete${n.lida ? '' : ' lembrete-nova'}`}>
                <div>
                  <Chip tone={n.tipo === 'MEDIDA' ? 'warn' : 'info'}>{n.tipo === 'MEDIDA' ? 'Medida' : 'Reunião'}</Chip>{' '}
                  {!n.lida && <Chip tone="bad">Por ler</Chip>}
                  <p style={{ margin: '6px 0 0' }}>{n.mensagem}</p>
                  <span className="muted">{fmtDateTime(n.lembrarEm)} {n.ocorrenciaId && <>· <Link to={`/ocorrencias/${n.ocorrenciaId}`}>Ver ocorrência</Link></>}{n.reuniaoId && <>· <Link to="/reunioes">Ver reuniões</Link></>}</span>
                </div>
                {!n.lida && <Button small variant="secondary" onClick={() => void marcar(n.id)}>Marcar como lido</Button>}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  )
}
