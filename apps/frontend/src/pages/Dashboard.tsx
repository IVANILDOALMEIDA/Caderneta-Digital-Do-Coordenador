import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { CONFIG } from '../config'
import { ESTADO_LABEL, ESTADO_TONE, dataExtensa, fmtDate, fmtMes, isEmAtraso, primeiroNome, saudacao } from '../lib/format'
import { useApi, usePageTitle } from '../lib/hooks'
import type { DashboardDados, ResumoAdmin } from '../types'
import { Card, Chip, EmptyState, ErrorBox, Loading } from '../ui/components'
import { Icon, type IconName } from '../ui/Icon'

function Indicador({ icon, nome, valor, tom }: { icon: IconName; nome: string; valor: number; tom?: 'bad' }) {
  return (
    <Card className="stat">
      <span className={`stat-ico${tom ? ' stat-ico-bad' : ''}`}><Icon name={icon} size={22} /></span>
      <div><p className="muted">{nome}</p><p className={`stat-n${tom ? ' bad' : ''}`}>{valor}</p></div>
    </Card>
  )
}

function Barras({ itens }: { itens: { nome: string; total: number }[] }) {
  const max = Math.max(1, ...itens.map((i) => i.total))
  return (
    <div>
      {itens.map((i) => (
        <div className="bar-row" key={i.nome}>
          <span>{i.nome}</span>
          <div className="bar-track" aria-hidden="true"><div className="bar-fill" style={{ width: `${(i.total / max) * 100}%` }} /></div>
          <span className="bar-val">{i.total}</span>
        </div>
      ))}
    </div>
  )
}

function PainelAdmin() {
  const { data, loading, error, reload } = useApi<ResumoAdmin>('/admin/resumo')
  if (loading && !data) return <Loading />
  if (error) return <ErrorBox message={error} onRetry={reload} />
  if (!data) return null
  const itens = [
    ['Utilizadores activos', data.utilizadoresActivos, '/utilizadores'],
    ['Turmas', data.turmas, '/estrutura'],
    ['Alunos activos', data.alunosActivos, '/alunos'],
    ['Categorias de ocorrência', data.categorias, '/catalogos'],
    ['Tipos de medida', data.tiposMedida, '/catalogos'],
  ] as const
  return (
    <div className="grid grid-4">
      {itens.map(([nome, n, to]) => (
        <Card key={nome}>
          <p className="muted">{nome}</p>
          <p className="stat-n">{n}</p>
          <Link to={to}>Gerir</Link>
        </Card>
      ))}
    </div>
  )
}

function PainelGestao() {
  const { pode } = useAuth()
  const { data, loading, error, reload } = useApi<DashboardDados>('/dashboard')
  if (loading && !data) return <Loading />
  if (error) return <ErrorBox message={error} onRetry={reload} />
  if (!data) return null
  const maxMes = Math.max(1, ...data.porMes.map((m) => m.total))
  return (
    <>
      <div className="grid grid-4">
        <Indicador icon="alert" nome="Ocorrências este mês" valor={data.ocorrenciasMes} />
        <Indicador icon="clock" nome="Medidas por cumprir" valor={data.medidasPorCumprir} />
        <Indicador icon="check" nome="Medidas em atraso" valor={data.medidasEmAtraso} tom={data.medidasEmAtraso ? 'bad' : undefined} />
        <Indicador icon="users" nome="Alunos reincidentes (90 dias)" valor={data.alunosReincidentes.length} />
      </div>

      <div className="grid grid-3-2 mt">
        <Card title="Medidas com prazo a terminar" actions={<Link to="/medidas">Ver todas</Link>}>
          {data.prazos.length === 0 ? <EmptyState>Não há medidas por cumprir.</EmptyState> : (
            <ul className="lista-simples">
              {data.prazos.map((m) => (
                <li key={m.id}>
                  <Link to={`/alunos/${m.aluno.id}`}><strong>{m.aluno.nomeCompleto}</strong></Link>{' '}
                  <Chip tone={isEmAtraso(m) ? 'bad' : ESTADO_TONE[m.estado]}>{isEmAtraso(m) ? 'Em atraso' : ESTADO_LABEL[m.estado]}</Chip><br />
                  <span className="muted">{m.tipoMedida?.nome} · prazo {fmtDate(m.prazo)} · <Link to={`/ocorrencias/${m.ocorrenciaId}`}>ver ocorrência</Link></span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Alunos reincidentes">
          {data.alunosReincidentes.length === 0 ? <EmptyState>Nenhum aluno com 2 ou mais ocorrências nos últimos 90 dias.</EmptyState> : (
            <ul className="lista-simples">
              {data.alunosReincidentes.map((a) => (
                <li key={a.id}><Link to={`/alunos/${a.id}`}>{a.nomeCompleto}</Link> <Chip tone="warn">{a.total} ocorrências</Chip></li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid grid-2 mt">
        <Card title="Ocorrências por mês (últimos 6 meses)">
          <div className="bars-v" role="img" aria-label={`Ocorrências por mês: ${data.porMes.map((m) => `${fmtMes(m.mes)} ${m.total}`).join(', ')}`}>
            {data.porMes.map((m) => (
              <div className="col" key={m.mes}>
                <span className="v">{m.total}</span>
                <div className="b" style={{ height: `${(m.total / maxMes) * 100}%` }} />
                <span>{fmtMes(m.mes)}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Ocorrências por categoria">
          {data.porCategoria.length === 0 ? <EmptyState>Sem ocorrências registadas.</EmptyState> : <Barras itens={data.porCategoria} />}
        </Card>
      </div>
      {pode('DIRECCAO') && <p className="muted mt">O perfil Direcção tem acesso apenas de leitura.</p>}
    </>
  )
}

export default function Dashboard() {
  usePageTitle('Painel')
  const { user, pode } = useAuth()
  const nome = user ? primeiroNome(user.nome) : ''
  return (
    <div className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">{dataExtensa()}</p>
          <h1 tabIndex={-1} id="titulo-pagina">{saudacao()}, {nome}. <span className="accent">Eis o ponto de situação.</span></h1>
          <p className="subtitle">
            {pode('ADMINISTRADOR') ? `Resumo da gestão do ${CONFIG.escolaNome}.` : `Actividade escolar${user?.turno ? ` do turno ${user.turno.nome}` : ''}, em resumo.`}
          </p>
        </div>
        {pode('COORDENADOR') && <Link className="btn btn-primary" to="/ocorrencias/nova"><Icon name="plus" size={18} /> Registar ocorrência</Link>}
      </header>
      {pode('ADMINISTRADOR') ? <PainelAdmin /> : <PainelGestao />}
    </div>
  )
}
