import type * as T from '../../types'

// Base de dados fictícia (guardada no navegador) com a mesma forma do schema Prisma.
// Todos os dados são fictícios (Lei n.º 22/11).

export interface RawUser { id: number; nome: string; identificador: string; password: string; perfil: T.Perfil; activo: boolean; turnoId: number | null }
export interface RawAluno { id: number; numeroProcesso: string; nomeCompleto: string; dataNascimento: string; turmaId: number; activo: boolean }
export interface RawAE { id: number; alunoId: number; encarregadoId: number; parentesco: string }
export interface RawOc { id: number; dataHora: string; local: string; descricao: string; gravidade: T.Gravidade; categoriaId: number; turnoId: number; registadaPorId: number; anulada: boolean; anuladaEm: string | null; motivoAnulacao: string | null }
export interface RawOA { id: number; ocorrenciaId: number; alunoId: number; observacao: string | null }
export interface RawPart { id: number; ocorrenciaId: number; tipo: T.TipoParticipante; nome: string; funcao: T.FuncaoParticipante; nota: string | null; alunoId: number | null }
export interface RawMed { id: number; ocorrenciaAlunoId: number; tipoMedidaId: number; descricao: string; dataAplicacao: string; prazo: string | null; estado: T.EstadoMedida; registadaPorId: number }
export interface RawHist { id: number; medidaId: number; estadoAnterior: T.EstadoMedida | null; estadoNovo: T.EstadoMedida; alteradoEm: string; alteradoPorId: number; nota: string | null }
export interface RawCont { id: number; alunoEncarregadoId: number; ocorrenciaId: number | null; dataHora: string; meio: T.MeioContacto; resumo: string; registadoPorId: number }
export interface RawReu { id: number; dataHora: string; local: string | null; assunto: string; participantes: string | null; alunoId: number | null; encarregadoId: number | null; agendadaPorId: number }
export interface RawNot { id: number; utilizadorId: number; tipo: T.TipoNotificacao; mensagem: string; lembrarEm: string; lida: boolean; lidaEm: string | null; reuniaoId: number | null; medidaId: number | null }
export interface RawAud { id: number; utilizadorId: number; accao: T.AccaoAuditoria; entidade: T.EntidadeAuditada; entidadeId: number; dataHora: string; detalhes: unknown }

export interface DB {
  seq: Record<string, number>
  turnos: T.Turno[]
  cursos: T.Curso[]
  classes: T.Classe[]
  turmas: T.Turma[]
  utilizadores: RawUser[]
  alunos: RawAluno[]
  encarregados: T.Encarregado[]
  alunoEncarregados: RawAE[]
  categorias: T.Categoria[]
  tiposMedida: T.TipoMedida[]
  ocorrencias: RawOc[]
  ocorrenciaAlunos: RawOA[]
  participantes: RawPart[]
  medidas: RawMed[]
  historico: RawHist[]
  contactos: RawCont[]
  reunioes: RawReu[]
  notificacoes: RawNot[]
  auditoria: RawAud[]
}

const KEY = 'cdc-mock-db-v1'
const p2 = (n: number) => String(n).padStart(2, '0')

function off(days: number, h = 9, m = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}
function dia(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
}

function seed(): DB {
  const db: DB = {
    seq: {},
    turnos: [], cursos: [], classes: [], turmas: [], utilizadores: [], alunos: [], encarregados: [],
    alunoEncarregados: [], categorias: [], tiposMedida: [], ocorrencias: [], ocorrenciaAlunos: [],
    participantes: [], medidas: [], historico: [], contactos: [], reunioes: [], notificacoes: [], auditoria: [],
  }
  const add = <X extends { id: number }>(table: keyof DB, row: Omit<X, 'id'>): X => {
    const id = (db.seq[table as string] ?? 0) + 1
    db.seq[table as string] = id
    const full = { id, ...row } as X
    ;(db[table] as unknown as X[]).push(full)
    return full
  }

  for (const nome of ['Manhã', 'Tarde', 'Noite']) add<T.Turno>('turnos', { nome })
  for (const nome of ['Informática', 'Electricidade', 'Mecânica']) add<T.Curso>('cursos', { nome })
  for (const designacao of ['10.ª', '11.ª', '12.ª', '13.ª']) add<T.Classe>('classes', { designacao })
  const turmasSeed: [string, number, number, number][] = [
    ['A', 1, 1, 1], ['B', 1, 1, 2], ['A', 2, 2, 1], ['A', 2, 3, 3], ['A', 1, 2, 2], ['A', 3, 1, 3],
  ]
  for (const [designacao, turnoId, cursoId, classeId] of turmasSeed) {
    add<T.Turma>('turmas', { designacao, anoLectivo: '2026/2027', turnoId, cursoId, classeId })
  }

  add<RawUser>('utilizadores', { nome: 'Administrador', identificador: 'admin', password: 'admin123', perfil: 'ADMINISTRADOR', activo: true, turnoId: null })
  add<RawUser>('utilizadores', { nome: 'Mateus Silva', identificador: 'mateus.silva', password: 'coord123', perfil: 'COORDENADOR', activo: true, turnoId: 1 })
  add<RawUser>('utilizadores', { nome: 'Ana Costa', identificador: 'ana.costa', password: 'coord123', perfil: 'COORDENADOR', activo: true, turnoId: 2 })
  add<RawUser>('utilizadores', { nome: 'Direcção', identificador: 'direccao', password: 'dir123', perfil: 'DIRECCAO', activo: true, turnoId: null })

  const nomes = ['Bruno Matos', 'Carla Dias', 'David Pinto', 'Elsa Gomes', 'Fábio Neto', 'Graça Lopes', 'Hélder Cruz', 'Inês Baptista',
    'Jorge Sebastião', 'Karina Mendes', 'Luís Fortunato', 'Mariana Costa', 'Nelson Tavares', 'Olga Ferreira', 'Paulo Quissanga',
    'Quitéria Silva', 'Rui Domingos', 'Sandra Kiala', 'Tomás Bento', 'Ucha Miguel', 'Vasco Pires', 'Wilma Santos', 'Xavier Lima', 'Yara Cardoso']
  nomes.forEach((nomeCompleto, i) => {
    add<RawAluno>('alunos', {
      numeroProcesso: `2026-${String(i + 1).padStart(3, '0')}`,
      nomeCompleto,
      dataNascimento: `${2008 + (i % 4)}-${p2((i % 12) + 1)}-${p2((i % 27) + 1)}`,
      turmaId: (i % 6) + 1,
      activo: true,
    })
  })
  const encNomes = ['Manuel Matos', 'Rosa Dias', 'Joaquim Pinto', 'Teresa Gomes', 'António Neto', 'Lurdes Lopes']
  encNomes.forEach((nomeCompleto, i) => {
    const e = add<T.Encarregado>('encarregados', { nomeCompleto, telefone: `9${String(23000000 + i * 111111).slice(0, 8)}` })
    add<RawAE>('alunoEncarregados', { alunoId: i + 1, encarregadoId: e.id, parentesco: i % 2 ? 'Mãe' : 'Pai' })
  })

  for (const nome of ['Indisciplina', 'Agressão', 'Atraso reiterado', 'Uso de telemóvel', 'Danos materiais', 'Falta de material']) {
    add<T.Categoria>('categorias', { nome, activa: true })
  }
  for (const nome of ['Advertência oral', 'Advertência escrita', 'Trabalho comunitário', 'Contacto com o encarregado', 'Acompanhamento psicopedagógico', 'Suspensão']) {
    add<T.TipoMedida>('tiposMedida', { nome, activo: true })
  }

  type MedSeed = { a: number; tipo: number; desc: string; apl: number; prazo: number | null; estado: T.EstadoMedida }
  const oc = (o: { d: number; h?: number; local: string; desc: string; g: T.Gravidade; cat: number; turno: number; user: number; alunos: [number, string | null][]; parts?: [T.TipoParticipante, string, T.FuncaoParticipante, string | null][]; meds?: MedSeed[] }) => {
    const reg = add<RawOc>('ocorrencias', {
      dataHora: off(o.d, o.h ?? 10, 15), local: o.local, descricao: o.desc, gravidade: o.g, categoriaId: o.cat,
      turnoId: o.turno, registadaPorId: o.user, anulada: false, anuladaEm: null, motivoAnulacao: null,
    })
    const oas = o.alunos.map(([alunoId, observacao]) => add<RawOA>('ocorrenciaAlunos', { ocorrenciaId: reg.id, alunoId, observacao }))
    for (const [tipo, nome, funcao, nota] of o.parts ?? []) {
      add<RawPart>('participantes', { ocorrenciaId: reg.id, tipo, nome, funcao, nota, alunoId: null })
    }
    for (const m of o.meds ?? []) {
      const med = add<RawMed>('medidas', {
        ocorrenciaAlunoId: oas[m.a].id, tipoMedidaId: m.tipo, descricao: m.desc, dataAplicacao: dia(m.apl),
        prazo: m.prazo === null ? null : dia(m.prazo), estado: m.estado, registadaPorId: o.user,
      })
      add<RawHist>('historico', { medidaId: med.id, estadoAnterior: null, estadoNovo: 'PENDENTE', alteradoEm: off(m.apl, 11), alteradoPorId: o.user, nota: 'Medida registada' })
      if (m.estado !== 'PENDENTE') {
        add<RawHist>('historico', { medidaId: med.id, estadoAnterior: 'PENDENTE', estadoNovo: m.estado, alteradoEm: off(Math.min(m.apl + 2, 0), 15), alteradoPorId: o.user, nota: null })
      }
    }
    return reg
  }

  oc({ d: -1, local: 'Pátio', desc: 'Durante o intervalo, três alunos de turmas diferentes discutiram no pátio. Um professor e um funcionário assistiram e intervieram.', g: 'MODERADA', cat: 1, turno: 1, user: 2,
    alunos: [[1, 'Iniciou a discussão'], [2, null], [3, null]], parts: [['TESTEMUNHA', 'Prof. Rui Lopes', 'PROFESSOR', null], ['TESTEMUNHA', 'Ana Cruz', 'FUNCIONARIO', 'Separou os alunos']],
    meds: [{ a: 0, tipo: 4, desc: 'Conversar com o encarregado sobre o comportamento no intervalo.', apl: -1, prazo: 4, estado: 'PENDENTE' }, { a: 1, tipo: 2, desc: 'Advertência escrita ao aluno.', apl: -1, prazo: 3, estado: 'EM_CURSO' }] })
  oc({ d: -3, local: 'Sala 12', desc: 'O aluno usou o telemóvel durante a prova, apesar de avisado duas vezes.', g: 'LEVE', cat: 4, turno: 1, user: 2, alunos: [[1, null]], parts: [['TESTEMUNHA', 'Prof. Marta Paulo', 'PROFESSOR', null]],
    meds: [{ a: 0, tipo: 1, desc: 'Advertência oral.', apl: -3, prazo: -2, estado: 'CUMPRIDA' }] })
  oc({ d: -5, local: 'Portaria', desc: 'Terceiro atraso do mês, sem justificação apresentada.', g: 'LEVE', cat: 3, turno: 1, user: 2, alunos: [[5, null]],
    meds: [{ a: 0, tipo: 4, desc: 'Contactar o encarregado de educação.', apl: -5, prazo: -1, estado: 'PENDENTE' }] })
  oc({ d: -7, local: 'Oficina de electricidade', desc: 'Foram danificados dois multímetros durante a aula prática.', g: 'GRAVE', cat: 5, turno: 1, user: 2, alunos: [[8, 'Manuseamento incorrecto'], [14, null]], parts: [['INTERVENIENTE', 'Eng.º Paulo Neves', 'PROFESSOR', 'Orientou a aula']],
    meds: [{ a: 0, tipo: 3, desc: 'Trabalho comunitário na oficina durante duas semanas.', apl: -7, prazo: 7, estado: 'EM_CURSO' }, { a: 1, tipo: 2, desc: 'Advertência escrita.', apl: -7, prazo: -2, estado: 'NAO_CUMPRIDA' }] })
  oc({ d: -10, local: 'Biblioteca', desc: 'O aluno rasgou páginas de um livro e recusou-se a pedir desculpa.', g: 'MODERADA', cat: 1, turno: 2, user: 3, alunos: [[3, null]],
    meds: [{ a: 0, tipo: 2, desc: 'Advertência escrita.', apl: -10, prazo: -6, estado: 'CUMPRIDA' }] })
  oc({ d: -13, local: 'Corredor B', desc: 'Empurrões entre dois alunos à saída da sala.', g: 'GRAVE', cat: 2, turno: 1, user: 2, alunos: [[1, null], [7, null]], parts: [['TESTEMUNHA', 'Sofia Tavares', 'FUNCIONARIO', null]],
    meds: [{ a: 0, tipo: 6, desc: 'Suspensão de dois dias.', apl: -13, prazo: -10, estado: 'CUMPRIDA' }, { a: 1, tipo: 6, desc: 'Suspensão de dois dias.', apl: -13, prazo: -10, estado: 'CUMPRIDA' }] })
  oc({ d: -18, local: 'Sala 4', desc: 'O aluno não trouxe o material pedido pela terceira vez consecutiva.', g: 'LEVE', cat: 6, turno: 1, user: 2, alunos: [[4, null]],
    meds: [{ a: 0, tipo: 1, desc: 'Advertência oral.', apl: -18, prazo: null, estado: 'CUMPRIDA' }] })
  oc({ d: -24, local: 'Pátio', desc: 'Discussão acesa por causa de um jogo de futebol.', g: 'LEVE', cat: 1, turno: 2, user: 3, alunos: [[9, null], [10, null]],
    meds: [{ a: 0, tipo: 1, desc: 'Advertência oral.', apl: -24, prazo: null, estado: 'CUMPRIDA' }] })
  oc({ d: -33, local: 'Portaria', desc: 'Atraso reiterado durante o mês.', g: 'LEVE', cat: 3, turno: 1, user: 2, alunos: [[1, null]],
    meds: [{ a: 0, tipo: 4, desc: 'Contacto telefónico com o encarregado.', apl: -33, prazo: -30, estado: 'CUMPRIDA' }] })
  oc({ d: -45, local: 'Sala 7', desc: 'Interrupção constante da aula e desrespeito ao professor.', g: 'MODERADA', cat: 1, turno: 1, user: 2, alunos: [[5, null]],
    meds: [{ a: 0, tipo: 5, desc: 'Encaminhamento para acompanhamento psicopedagógico.', apl: -45, prazo: -20, estado: 'CUMPRIDA' }] })
  oc({ d: -62, local: 'Refeitório', desc: 'Aluno envolvido numa troca de insultos.', g: 'LEVE', cat: 1, turno: 1, user: 2, alunos: [[2, null]],
    meds: [{ a: 0, tipo: 1, desc: 'Advertência oral.', apl: -62, prazo: null, estado: 'CUMPRIDA' }] })

  const aeBruno = db.alunoEncarregados.find((x) => x.alunoId === 1)!
  add<RawCont>('contactos', { alunoEncarregadoId: aeBruno.id, ocorrenciaId: 6, dataHora: off(-12, 14), meio: 'TELEFONE', resumo: 'Encarregado informado da suspensão e da data de regresso.', registadoPorId: 2 })
  add<RawReu>('reunioes', { dataHora: off(2, 14), local: 'Gabinete da coordenação', assunto: 'Acompanhamento do aluno Bruno Matos', participantes: 'Coordenador, encarregado', alunoId: 1, encarregadoId: aeBruno.encarregadoId, agendadaPorId: 2 })
  add<RawReu>('reunioes', { dataHora: off(6, 10), local: 'Sala de reuniões', assunto: 'Balanço das medidas em curso', participantes: 'Coordenadores de turno', alunoId: null, encarregadoId: null, agendadaPorId: 2 })

  const reuniao = db.reunioes[0]
  add<RawNot>('notificacoes', { utilizadorId: 2, tipo: 'REUNIAO', mensagem: 'Reunião «Acompanhamento do aluno Bruno Matos» daqui a 2 dias.', lembrarEm: off(0, 8), lida: false, lidaEm: null, reuniaoId: reuniao.id, medidaId: null })
  for (const m of db.medidas.filter((x) => (x.estado === 'PENDENTE' || x.estado === 'EM_CURSO') && x.prazo)) {
    const oa = db.ocorrenciaAlunos.find((x) => x.id === m.ocorrenciaAlunoId)!
    const o = db.ocorrencias.find((x) => x.id === oa.ocorrenciaId)!
    const aluno = db.alunos.find((x) => x.id === oa.alunoId)!
    const tipo = db.tiposMedida.find((x) => x.id === m.tipoMedidaId)!
    add<RawNot>('notificacoes', {
      utilizadorId: o.registadaPorId, tipo: 'MEDIDA',
      mensagem: `Medida «${tipo.nome}» de ${aluno.nomeCompleto} com prazo a ${m.prazo!.split('-').reverse().join('/')}.`,
      lembrarEm: off(0, 8), lida: false, lidaEm: null, reuniaoId: null, medidaId: m.id,
    })
  }
  for (const o of db.ocorrencias) {
    add<RawAud>('auditoria', { utilizadorId: o.registadaPorId, accao: 'CRIAR', entidade: 'OCORRENCIA', entidadeId: o.id, dataHora: o.dataHora, detalhes: { local: o.local } })
  }
  return db
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as DB
  } catch {
    /* base corrompida: recomeça com dados novos */
  }
  const fresh = seed()
  try { localStorage.setItem(KEY, JSON.stringify(fresh)) } catch { /* sem armazenamento */ }
  return fresh
}

export let db: DB = load()

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* sem armazenamento */ }
}

export function nextId(table: keyof DB): number {
  const id = (db.seq[table as string] ?? 0) + 1
  db.seq[table as string] = id
  return id
}

export function resetMock() {
  db = seed()
  save()
}
