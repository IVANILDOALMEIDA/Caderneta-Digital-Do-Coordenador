import type {
  EstadoMedida, FuncaoParticipante, Gravidade, MeioContacto, Medida, Perfil, TipoParticipante,
} from '../types'

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'muted'

export const PERFIL_LABEL: Record<Perfil, string> = {
  ADMINISTRADOR: 'Administrador',
  COORDENADOR: 'Coordenador de turno',
  DIRECCAO: 'Direcção',
}
export const GRAVIDADE_LABEL: Record<Gravidade, string> = { LEVE: 'Leve', MODERADA: 'Moderada', GRAVE: 'Grave' }
export const GRAVIDADE_TONE: Record<Gravidade, Tone> = { LEVE: 'info', MODERADA: 'warn', GRAVE: 'bad' }
export const ESTADO_LABEL: Record<EstadoMedida, string> = {
  PENDENTE: 'Pendente',
  EM_CURSO: 'Em curso',
  CUMPRIDA: 'Cumprida',
  NAO_CUMPRIDA: 'Não cumprida',
  CANCELADA: 'Cancelada',
}
export const ESTADO_TONE: Record<EstadoMedida, Tone> = {
  PENDENTE: 'warn',
  EM_CURSO: 'info',
  CUMPRIDA: 'ok',
  NAO_CUMPRIDA: 'bad',
  CANCELADA: 'muted',
}
export const TIPO_PARTICIPANTE_LABEL: Record<TipoParticipante, string> = {
  TESTEMUNHA: 'Testemunha',
  INTERVENIENTE: 'Interveniente',
}
export const FUNCAO_LABEL: Record<FuncaoParticipante, string> = {
  PROFESSOR: 'Professor',
  FUNCIONARIO: 'Funcionário',
  ALUNO: 'Aluno',
  OUTRO: 'Outro',
}
export const MEIO_LABEL: Record<MeioContacto, string> = {
  TELEFONE: 'Telefone',
  PRESENCIAL: 'Presencial',
  MENSAGEM: 'Mensagem',
}

export const ESTADOS_POR_CUMPRIR: EstadoMedida[] = ['PENDENTE', 'EM_CURSO']

export function opcoes<T extends string>(labels: Record<T, string>): { value: T; label: string }[] {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }))
}

const dtf = new Intl.DateTimeFormat('pt-PT', { dateStyle: 'short', timeStyle: 'short' })
const mesf = new Intl.DateTimeFormat('pt-PT', { month: 'short', year: '2-digit' })

export function fmtDateTime(iso: string): string {
  return dtf.format(new Date(iso))
}

/** Formata uma data AAAA-MM-DD (ou ISO) como DD/MM/AAAA, sem deslocamentos de fuso. */
export function fmtDate(value: string | null | undefined): string {
  if (!value) return '—'
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (m) return `${m[3]}/${m[2]}/${m[1]}`
  return new Date(value).toLocaleDateString('pt-PT')
}

export function fmtMes(aaaaMm: string): string {
  const [a, m] = aaaaMm.split('-').map(Number)
  return mesf.format(new Date(a, m - 1, 1))
}

const p2 = (n: number) => String(n).padStart(2, '0')

export function todayISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
}

export function addDaysISO(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
}

/** ISO → valor para <input type="datetime-local">. */
export function toInputDateTime(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`
}

export function nowInputDateTime(): string {
  return toInputDateTime(new Date().toISOString())
}

export function fromInputDateTime(value: string): string {
  return new Date(value).toISOString()
}

export function isPorCumprir(m: Pick<Medida, 'estado'>): boolean {
  return ESTADOS_POR_CUMPRIR.includes(m.estado)
}

export function isEmAtraso(m: Pick<Medida, 'estado' | 'prazo'>): boolean {
  return isPorCumprir(m) && !!m.prazo && m.prazo < todayISO()
}

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Ocorreu um erro inesperado. Tente novamente.'
}

export function saudacao(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia'
  if (h < 19) return 'Boa tarde'
  return 'Boa noite'
}

export function dataExtensa(): string {
  return new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
}

export function dataCurta(): string {
  return new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
}

export function iniciais(nome: string): string {
  const p = nome.trim().split(/\s+/).filter(Boolean)
  if (p.length === 0) return '?'
  return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase()
}

export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? ''
}
