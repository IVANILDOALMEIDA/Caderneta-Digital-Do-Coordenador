import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { CONFIG } from '../config'
import { PERFIL_LABEL, dataCurta, iniciais } from '../lib/format'
import { useApi } from '../lib/hooks'
import type { Notificacao, Perfil } from '../types'
import { Icon, type IconName } from './Icon'

interface Item { to: string; label: string; icon: IconName; perfis: Perfil[]; end?: boolean }
interface Grupo { titulo: string; itens: Item[] }
const TODOS: Perfil[] = ['ADMINISTRADOR', 'COORDENADOR', 'DIRECCAO']

// Para acrescentar uma página ao menu: junte uma linha aqui (e a rota em App.tsx).
const MENU: Grupo[] = [
  { titulo: 'Geral', itens: [
    { to: '/', label: 'Painel', icon: 'dashboard', perfis: TODOS, end: true },
    { to: '/alunos', label: 'Alunos', icon: 'users', perfis: TODOS },
    { to: '/ocorrencias', label: 'Ocorrências', icon: 'alert', perfis: ['COORDENADOR', 'DIRECCAO'] },
    { to: '/medidas', label: 'Medidas', icon: 'check', perfis: ['COORDENADOR', 'DIRECCAO'] },
  ] },
  { titulo: 'Acompanhamento', itens: [
    { to: '/encarregados', label: 'Encarregados', icon: 'contact', perfis: ['ADMINISTRADOR', 'COORDENADOR'] },
    { to: '/reunioes', label: 'Reuniões', icon: 'calendar', perfis: ['COORDENADOR'] },
    { to: '/notificacoes', label: 'Lembretes', icon: 'bell', perfis: ['COORDENADOR'] },
    { to: '/relatorios', label: 'Relatórios', icon: 'chart', perfis: ['COORDENADOR', 'DIRECCAO'] },
  ] },
  { titulo: 'Administração', itens: [
    { to: '/estrutura', label: 'Estrutura escolar', icon: 'building', perfis: ['ADMINISTRADOR'] },
    { to: '/catalogos', label: 'Catálogos', icon: 'tag', perfis: ['ADMINISTRADOR'] },
    { to: '/utilizadores', label: 'Utilizadores', icon: 'shield', perfis: ['ADMINISTRADOR'] },
    { to: '/auditoria', label: 'Auditoria', icon: 'clipboard', perfis: ['ADMINISTRADOR'] },
  ] },
]

const NOMES: Record<string, string> = {
  alunos: 'Alunos', ocorrencias: 'Ocorrências', medidas: 'Medidas', encarregados: 'Encarregados', reunioes: 'Reuniões',
  notificacoes: 'Lembretes', relatorios: 'Relatórios', estrutura: 'Estrutura escolar', catalogos: 'Catálogos',
  utilizadores: 'Utilizadores', auditoria: 'Auditoria', conta: 'A minha conta',
}

function caminho(pathname: string): { label: string; to?: string }[] {
  const s = pathname.split('/').filter(Boolean)
  if (s.length === 0) return [{ label: 'Painel' }]
  const lista: { label: string; to?: string }[] = [{ label: NOMES[s[0]] ?? 'Página', to: s.length > 1 ? `/${s[0]}` : undefined }]
  if (s[1] === 'nova') lista.push({ label: 'Nova' })
  else if (s[1]) lista.push({ label: s[0] === 'alunos' ? 'Ficha' : 'Detalhe', to: s[2] ? `/${s[0]}/${s[1]}` : undefined })
  if (s[2] === 'editar') lista.push({ label: 'Editar' })
  return lista
}

export function Layout() {
  const { user, logout } = useAuth()
  const loc = useLocation()
  const nav = useNavigate()
  const [aberto, setAberto] = useState(false)
  const [menuUser, setMenuUser] = useState(false)
  const fecharRef = useRef<HTMLButtonElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const userRef = useRef<HTMLDivElement>(null)
  const temLembretes = user?.perfil === 'COORDENADOR'
  const lembretes = useApi<Notificacao[]>(temLembretes ? '/notificacoes' : null)
  const porLer = (lembretes.data ?? []).filter((n) => !n.lida).length

  useEffect(() => {
    setAberto(false)
    setMenuUser(false)
    if (temLembretes) lembretes.reload()
    window.scrollTo(0, 0)
    const t = setTimeout(() => {
      const h = document.getElementById('titulo-pagina')
      ;(h ?? document.getElementById('conteudo'))?.focus({ preventScroll: true })
    }, 0)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname])

  useEffect(() => {
    if (!aberto) return
    fecharRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAberto(false); burgerRef.current?.focus() } }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [aberto])

  useEffect(() => {
    if (!menuUser) return
    const fora = (e: MouseEvent) => { if (!userRef.current?.contains(e.target as Node)) setMenuUser(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuUser(false) }
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', onKey) }
  }, [menuUser])

  if (!user) return null
  const sair = async () => { await logout(); nav('/entrar') }
  const migalhas = caminho(loc.pathname)

  return (
    <div className="shell">
      <a className="skip" href="#conteudo">Saltar para o conteúdo</a>
      {aberto && <div className="scrim" onClick={() => setAberto(false)} aria-hidden="true" />}

      <aside id="menu-lateral" className={`sidebar${aberto ? ' sidebar-aberta' : ''}`} aria-label="Menu lateral">
        <div className="side-top">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true"><Icon name="book" size={22} /></span>
            <span><strong>{CONFIG.appNome.toUpperCase()}</strong>{/*<small>{CONFIG.appSubtitulo.toUpperCase()}</small>*/}</span>
          </div>
          <button type="button" ref={fecharRef} className="drawer-close" onClick={() => setAberto(false)} aria-label="Fechar menu"><Icon name="close" size={20} /></button>
        </div>
        <div className="school-card">
          <span className="school-mark" aria-hidden="true">{CONFIG.escolaNome[0]}</span>
          <span><strong>{CONFIG.escolaNome}</strong><small>Ano lectivo {CONFIG.anoLectivo}</small></span>
        </div>
        <nav aria-label="Principal" className="side-nav">
          {MENU.map((g) => {
            const itens = g.itens.filter((i) => i.perfis.includes(user.perfil))
            if (itens.length === 0) return null
            return (
              <Fragment key={g.titulo}>
                <p className="nav-titulo">{g.titulo}</p>
                {itens.map((i) => (
                  <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => `nav-link${isActive ? ' nav-on' : ''}`}>
                    <Icon name={i.icon} size={19} /><span>{i.label}</span>
                    {i.to === '/notificacoes' && porLer > 0 && <span className="badge" aria-label={`${porLer} por ler`}>{porLer}</span>}
                  </NavLink>
                ))}
              </Fragment>
            )
          })}
        </nav>
      </aside>

      <div className="content">
        <header className="topbar">
          <button type="button" ref={burgerRef} className="burger" aria-expanded={aberto} aria-controls="menu-lateral" aria-label="Abrir menu" onClick={() => setAberto(true)}>
            <Icon name="menu" size={22} />
          </button>
          <span className="topbar-brand">{CONFIG.appNome}</span>
          <nav className="crumbs" aria-label="Localização">
            <ol>
              <li><span>{CONFIG.appNome}</span></li>
              {migalhas.map((m, i) => (
                <li key={m.label}>
                  <Icon name="chevron-right" size={14} />
                  {i === migalhas.length - 1 ? <strong aria-current="page">{m.label}</strong> : m.to ? <Link to={m.to}>{m.label}</Link> : <span>{m.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <span className="topbar-sep" />
          <span className="topbar-data"><Icon name="calendar" size={16} />{dataCurta()}</span>
          {temLembretes && (
            <Link to="/notificacoes" className="icon-btn" aria-label={`Lembretes: ${porLer} por ler`}>
              <Icon name="bell" size={20} />{porLer > 0 && <span className="dot" aria-hidden="true" />}
            </Link>
          )}
          <div className="user-menu" ref={userRef}>
            <button type="button" className="user-btn" aria-expanded={menuUser} aria-haspopup="true" onClick={() => setMenuUser((v) => !v)}>
              <span className="avatar" aria-hidden="true">{iniciais(user.nome)}</span>
              <span className="user-nome">{user.nome}</span>
              <Icon name="chevron-down" size={16} />
            </button>
            {menuUser && (
              <div className="user-pop">
                <p className="user-pop-info"><strong>{user.nome}</strong><br /><span>{PERFIL_LABEL[user.perfil]}{user.turno ? ` · ${user.turno.nome}` : ''}</span></p>
                <Link to="/conta" className="user-pop-item"><Icon name="user" size={17} /> A minha conta</Link>
                <button type="button" className="user-pop-item" onClick={() => void sair()}><Icon name="logout" size={17} /> Terminar sessão</button>
              </div>
            )}
          </div>
        </header>
        <main id="conteudo" tabIndex={-1} className="main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
