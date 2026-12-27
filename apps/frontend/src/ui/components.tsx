import {
  useEffect, useId, useRef, useState,
  type ButtonHTMLAttributes, type ReactNode,
} from 'react'
import { useLocation } from 'react-router-dom'
import type { Tone } from '../lib/format'
import { useApi, useDebounced } from '../lib/hooks'
import { whatsappUrl } from '../lib/whatsapp'
import type { Aluno, Pagina } from '../types'
import { Icon } from './Icon'

// ---------- Botões, etiquetas e avisos ----------
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; small?: boolean }
export function Button({ variant = 'primary', small, className = '', type = 'button', ...rest }: BtnProps) {
  return <button type={type} className={`btn btn-${variant}${small ? ' btn-sm' : ''} ${className}`} {...rest} />
}

/** Abre uma conversa de WhatsApp (noutra janela) com a mensagem já escrita. */
export function WhatsAppButton({ telefone, nome, mensagem, small = true }: { telefone: string; nome: string; mensagem?: string; small?: boolean }) {
  return (
    <a className={`btn btn-whatsapp${small ? ' btn-sm' : ''}`} href={whatsappUrl(telefone, mensagem)} target="_blank" rel="noopener noreferrer"
      aria-label={`Enviar mensagem de WhatsApp a ${nome} (abre noutra janela)`}>
      <Icon name="whatsapp" size={small ? 16 : 18} /> WhatsApp
    </a>
  )
}

export function Chip({ tone = 'muted', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`chip chip-${tone}`}>{children}</span>
}

export function Alert({ kind = 'error', children }: { kind?: 'error' | 'info' | 'success' | 'warn'; children: ReactNode }) {
  return (
    <div className={`alert alert-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}

export function Loading({ texto = 'A carregar…' }: { texto?: string }) {
  return <p className="loading" role="status">{texto}</p>
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Alert kind="error">
      {message} {onRetry && <Button variant="secondary" small onClick={onRetry}>Tentar de novo</Button>}
    </Alert>
  )
}

const GRUPO: Record<string, string> = {
  '': 'Geral', alunos: 'Geral', ocorrencias: 'Geral', medidas: 'Geral',
  encarregados: 'Acompanhamento', reunioes: 'Acompanhamento', notificacoes: 'Acompanhamento', relatorios: 'Acompanhamento',
  estrutura: 'Administração', catalogos: 'Administração', utilizadores: 'Administração', auditoria: 'Administração', conta: 'Conta',
}

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: string }) {
  const seg = useLocation().pathname.split('/')[1] ?? ''
  const etiqueta = eyebrow ?? GRUPO[seg]
  return (
    <div className="page-header">
      <div>
        {etiqueta && <p className="eyebrow">{etiqueta}</p>}
        <h1 tabIndex={-1} id="titulo-pagina">{title}</h1>
        {subtitle && <p className="subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  )
}

export function Card({ title, children, className = '', actions }: { title?: ReactNode; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-head">
          {title && <h2>{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

// ---------- Campos de formulário (todos com etiqueta associada) ----------
interface BaseField { label: string; error?: string; hint?: string; required?: boolean }

function FieldShell({ id, label, error, hint, required, children }: BaseField & { id: string; children: ReactNode }) {
  return (
    <div className={`field${error ? ' field-error' : ''}`}>
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}{required && <span className="sr-only"> (obrigatório)</span>}</label>
      {children}
      {hint && !error && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="error-text" id={`${id}-err`}>{error}</p>}
    </div>
  )
}
const describedBy = (id: string, error?: string, hint?: string) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined)

export function TextField({ label, error, hint, required, value, onChange, type = 'text', ...rest }:
  BaseField & { value: string; onChange: (v: string) => void; type?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required}
        aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...rest} />
    </FieldShell>
  )
}

export function PasswordField({ label, error, hint, required, value, onChange, ...rest }:
  BaseField & { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'>) {
  const id = useId()
  const [ver, setVer] = useState(false)
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      <div className="input-wrap">
        <input id={id} type={ver ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} required={required}
          aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...rest} />
        <button type="button" className="input-btn" onClick={() => setVer((v) => !v)} aria-pressed={ver} aria-label={ver ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}>
          <Icon name={ver ? 'eye-off' : 'eye'} size={18} />
        </button>
      </div>
    </FieldShell>
  )
}

export function TextAreaField({ label, error, hint, required, value, onChange, rows = 5, ...rest }:
  BaseField & { value: string; onChange: (v: string) => void; rows?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} required={required}
        aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...rest} />
    </FieldShell>
  )
}

export interface Opcao { value: string | number; label: string }
export function SelectField({ label, error, hint, required, value, onChange, options, placeholder, disabled }:
  BaseField & { value: string | number; onChange: (v: string) => void; options: Opcao[]; placeholder?: string; disabled?: boolean }) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} required={required}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} required={required} disabled={disabled}
        aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </FieldShell>
  )
}

export function CheckField({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId()
  return (
    <div className="field field-check">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-describedby={hint ? `${id}-hint` : undefined} />
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}

// ---------- Janela de diálogo acessível ----------
export function Modal({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null
    const el = ref.current
    const focaveis = () => Array.from(el?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])') ?? [])
    ;(focaveis().find((f) => f.tagName !== 'BUTTON' || !f.classList.contains('modal-x')) ?? el)?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return }
      if (e.key !== 'Tab') return
      const f = focaveis()
      if (f.length === 0) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('modal-aberto')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('modal-aberto')
      anterior?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="modal-fundo" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={`modal${wide ? ' modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref} tabIndex={-1}>
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="modal-x" onClick={onClose} aria-label="Fechar janela"><Icon name="close" size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

// ---------- Paginação e separadores ----------
export function Pagination({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const paginas = Math.max(1, Math.ceil(total / pageSize))
  if (total <= pageSize) return <p className="muted pag-info">{total} {total === 1 ? 'resultado' : 'resultados'}</p>
  return (
    <nav className="pagination" aria-label="Paginação">
      <span className="muted">{total} resultados · página {page} de {paginas}</span>
      <div>
        <Button variant="secondary" small disabled={page <= 1} onClick={() => onPage(page - 1)}>Anterior</Button>{' '}
        <Button variant="secondary" small disabled={page >= paginas} onClick={() => onPage(page + 1)}>Seguinte</Button>
      </div>
    </nav>
  )
}

export function Tabs({ tabs, active, onChange, label }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void; label: string }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} type="button" className={`tab${t.id === active ? ' tab-on' : ''}`} aria-pressed={t.id === active} onClick={() => onChange(t.id)}>{t.label}</button>
      ))}
    </div>
  )
}

export function TableWrap({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table>
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  )
}

// ---------- Procura de aluno ----------
export function AlunoPicker({ onPick, excluir = [], label = 'Procurar aluno' }: { onPick: (a: Aluno) => void; excluir?: number[]; label?: string }) {
  const [q, setQ] = useState('')
  const dq = useDebounced(q.trim(), 250)
  const { data, loading } = useApi<Pagina<Aluno>>(dq.length >= 2 ? '/alunos' : null, { q: dq, pageSize: 8, activo: 'true' })
  const id = useId()
  const itens = (data?.items ?? []).filter((a) => !excluir.includes(a.id))
  return (
    <div className="picker">
      <div className="field">
        <label htmlFor={id}>{label}</label>
        <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escreva pelo menos 2 letras do nome ou o n.º de processo" autoComplete="off" aria-describedby={`${id}-r`} />
      </div>
      <div id={`${id}-r`} aria-live="polite">
        {dq.length >= 2 && loading && <p className="muted">A procurar…</p>}
        {dq.length >= 2 && !loading && itens.length === 0 && <p className="muted">Nenhum aluno encontrado.</p>}
        {itens.length > 0 && (
          <ul className="picker-list">
            {itens.map((a) => (
              <li key={a.id}>
                <span>{a.nomeCompleto} <span className="muted">· {a.numeroProcesso} · {a.turma?.classe?.designacao} {a.turma?.curso?.nome} {a.turma?.designacao}</span></span>
                <Button small variant="secondary" onClick={() => { onPick(a); setQ('') }} aria-label={`Adicionar ${a.nomeCompleto}`}>Adicionar</Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function turmaNome(t?: { classe?: { designacao: string }; curso?: { nome: string }; designacao: string; turno?: { nome: string } }) {
  if (!t) return '—'
  return `${t.classe?.designacao ?? ''} ${t.curso?.nome ?? ''} ${t.designacao}${t.turno ? ` (${t.turno.nome})` : ''}`.trim()
}
