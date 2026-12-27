// Tipos alinhados com apps/api/prisma/schema.prisma (ver docs/modelo-de-dados.md).

export type Perfil = 'ADMINISTRADOR' | 'COORDENADOR' | 'DIRECCAO'
export type Gravidade = 'LEVE' | 'MODERADA' | 'GRAVE'
export type EstadoMedida = 'PENDENTE' | 'EM_CURSO' | 'CUMPRIDA' | 'NAO_CUMPRIDA' | 'CANCELADA'
export type TipoParticipante = 'TESTEMUNHA' | 'INTERVENIENTE'
export type FuncaoParticipante = 'PROFESSOR' | 'FUNCIONARIO' | 'ALUNO' | 'OUTRO'
export type MeioContacto = 'TELEFONE' | 'PRESENCIAL' | 'MENSAGEM'
export type TipoNotificacao = 'REUNIAO' | 'MEDIDA'
export type AccaoAuditoria = 'CRIAR' | 'ALTERAR' | 'ANULAR'
export type EntidadeAuditada = 'OCORRENCIA' | 'MEDIDA'

export interface Turno { id: number; nome: string }
export interface Curso { id: number; nome: string }
export interface Classe { id: number; designacao: string }
export interface Turma {
  id: number
  designacao: string
  anoLectivo: string
  turnoId: number
  cursoId: number
  classeId: number
  turno?: Turno
  curso?: Curso
  classe?: Classe
}

export interface Utilizador {
  id: number
  nome: string
  identificador: string
  perfil: Perfil
  activo: boolean
  turnoId: number | null
  turno?: Turno | null
}

export interface Encarregado { id: number; nomeCompleto: string; telefone: string }
export interface AlunoEncarregado {
  id: number
  alunoId: number
  encarregadoId: number
  parentesco: string
  encarregado: Encarregado
}
export interface Aluno {
  id: number
  numeroProcesso: string
  nomeCompleto: string
  dataNascimento: string // AAAA-MM-DD
  turmaId: number
  activo: boolean
  turma?: Turma
  encarregados?: AlunoEncarregado[]
}

export interface Categoria { id: number; nome: string; activa: boolean }
export interface TipoMedida { id: number; nome: string; activo: boolean }

export interface Participante {
  id: number
  ocorrenciaId: number
  tipo: TipoParticipante
  nome: string
  funcao: FuncaoParticipante
  nota: string | null
  alunoId: number | null
}

export interface HistoricoEstado {
  id: number
  medidaId: number
  estadoAnterior: EstadoMedida | null
  estadoNovo: EstadoMedida
  alteradoEm: string
  alteradoPor: { id: number; nome: string }
  nota: string | null
}

export interface Medida {
  id: number
  ocorrenciaAlunoId: number
  tipoMedidaId: number
  tipoMedida?: TipoMedida
  descricao: string
  dataAplicacao: string
  prazo: string | null
  estado: EstadoMedida
  registadaPor?: { id: number; nome: string }
  historico?: HistoricoEstado[]
}

export interface OcorrenciaAluno {
  id: number
  ocorrenciaId: number
  alunoId: number
  observacao: string | null
  aluno: Aluno
  medidas: Medida[]
}

export interface Contacto {
  id: number
  alunoEncarregadoId: number
  ocorrenciaId: number | null
  dataHora: string
  meio: MeioContacto
  resumo: string
  registadoPor?: { id: number; nome: string }
  alunoEncarregado?: AlunoEncarregado
}

export interface Ocorrencia {
  id: number
  dataHora: string
  local: string
  descricao: string
  gravidade: Gravidade
  categoriaId: number
  categoria?: Categoria
  turnoId: number
  turno?: Turno
  registadaPorId: number
  registadaPor?: { id: number; nome: string }
  anulada: boolean
  anuladaEm: string | null
  motivoAnulacao: string | null
  alunos: OcorrenciaAluno[]
  participantes: Participante[]
  contactos?: Contacto[]
}

/** Linha da listagem de ocorrências (versão resumida). */
export interface OcorrenciaResumo {
  id: number
  dataHora: string
  local: string
  gravidade: Gravidade
  categoria: Categoria
  turno: Turno
  anulada: boolean
  registadaPor: { id: number; nome: string }
  alunos: { id: number; nomeCompleto: string; numeroProcesso: string }[]
  totalMedidas: number
  medidasPorCumprir: number
}

export interface MedidaLinha extends Medida {
  aluno: { id: number; nomeCompleto: string; numeroProcesso: string }
  ocorrenciaId: number
}

export interface Reuniao {
  id: number
  dataHora: string
  local: string | null
  assunto: string
  participantes: string | null
  alunoId: number | null
  aluno?: { id: number; nomeCompleto: string } | null
  encarregadoId: number | null
  encarregado?: { id: number; nomeCompleto: string } | null
  agendadaPor?: { id: number; nome: string }
}

export interface Notificacao {
  id: number
  tipo: TipoNotificacao
  mensagem: string
  lembrarEm: string
  lida: boolean
  lidaEm: string | null
  reuniaoId: number | null
  medidaId: number | null
  ocorrenciaId?: number | null
}

export interface RegistoAuditoria {
  id: number
  utilizador: { id: number; nome: string }
  accao: AccaoAuditoria
  entidade: EntidadeAuditada
  entidadeId: number
  dataHora: string
  detalhes: unknown
}

export interface Pagina<T> { items: T[]; total: number; page: number; pageSize: number }

export interface DashboardDados {
  ocorrenciasMes: number
  medidasPorCumprir: number
  medidasEmAtraso: number
  alunosReincidentes: { id: number; nomeCompleto: string; total: number }[]
  porMes: { mes: string; total: number }[]
  porCategoria: { nome: string; total: number }[]
  prazos: MedidaLinha[]
}

export interface ResumoAdmin {
  utilizadoresActivos: number
  turmas: number
  alunosActivos: number
  categorias: number
  tiposMedida: number
}

export interface RelatorioTurmas {
  categorias: string[]
  linhas: { turmaId: number; turma: string; total: number; porCategoria: Record<string, number> }[]
  total: number
}
