import type * as T from '../../types'
import { ApiError } from '../errors'
import { db, nextId, save, resetMock } from './db'
import type { RawMed, RawOc, RawUser } from './db'

// Servidor simulado: responde aos mesmos caminhos que a API real deverá expor.
// Serve para desenvolver e demonstrar a interface sem a API (VITE_USE_MOCK=true).

interface Ctx { p: string[]; q: Record<string, string>; body: any; user: RawUser | null }
type Handler = (c: Ctx) => unknown

const routes: [string, RegExp, Handler][] = []
const route = (m: string, path: string, h: Handler) => routes.push([m, new RegExp(`^${path}$`), h])

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))
const find = <X extends { id: number }>(arr: X[], id: number) => arr.find((x) => x.id === id)
const p2 = (n: number) => String(n).padStart(2, '0')
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` }
const nowISO = () => new Date().toISOString()

const err = (status: number, message: string, fields: Record<string, string> = {}) => new ApiError(status, message, fields)
const need = (c: Ctx, ...perfis: T.Perfil[]) => {
  if (!c.user) throw err(401, 'Sessão inválida. Inicie sessão novamente.')
  if (!perfis.includes(c.user.perfil)) throw err(403, 'Não tem permissão para esta operação.')
  return c.user
}
const logged = (c: Ctx) => {
  if (!c.user) throw err(401, 'Sessão inválida. Inicie sessão novamente.')
  return c.user
}
const required = (fields: Record<string, unknown>, labels: Record<string, string>) => {
  const f: Record<string, string> = {}
  for (const k of Object.keys(labels)) {
    const v = fields[k]
    if (v === undefined || v === null || (typeof v === 'string' && v.trim() === '')) f[k] = `Preencha ${labels[k]}.`
  }
  if (Object.keys(f).length) throw err(400, 'Há campos por corrigir.', f)
}

const publico = (u: RawUser): T.Utilizador => ({
  id: u.id, nome: u.nome, identificador: u.identificador, perfil: u.perfil, activo: u.activo, turnoId: u.turnoId,
  turno: u.turnoId ? find(db.turnos, u.turnoId) ?? null : null,
})
const quem = (id: number) => { const u = find(db.utilizadores, id); return { id, nome: u?.nome ?? '—' } }

const turmaFull = (t: T.Turma): T.Turma => ({ ...t, turno: find(db.turnos, t.turnoId), curso: find(db.cursos, t.cursoId), classe: find(db.classes, t.classeId) })
const encsDe = (alunoId: number): T.AlunoEncarregado[] =>
  db.alunoEncarregados.filter((x) => x.alunoId === alunoId).map((x) => ({ ...x, encarregado: find(db.encarregados, x.encarregadoId)! }))
const alunoFull = (a: T.Aluno): T.Aluno => ({ ...a, turma: turmaFull(find(db.turmas, a.turmaId)!) })
const alunoCurto = (id: number) => { const a = find(db.alunos, id)!; return { id, nomeCompleto: a.nomeCompleto, numeroProcesso: a.numeroProcesso } }

const medidaFull = (m: RawMed): T.Medida => ({
  ...m,
  tipoMedida: find(db.tiposMedida, m.tipoMedidaId),
  registadaPor: quem(m.registadaPorId),
  historico: db.historico.filter((h) => h.medidaId === m.id).sort((a, b) => b.alteradoEm.localeCompare(a.alteradoEm))
    .map((h) => ({ id: h.id, medidaId: h.medidaId, estadoAnterior: h.estadoAnterior, estadoNovo: h.estadoNovo, alteradoEm: h.alteradoEm, alteradoPor: quem(h.alteradoPorId), nota: h.nota })),
})
const porCumprir = (m: { estado: T.EstadoMedida }) => m.estado === 'PENDENTE' || m.estado === 'EM_CURSO'
const emAtraso = (m: { estado: T.EstadoMedida; prazo: string | null }) => porCumprir(m) && !!m.prazo && m.prazo < hoje()

const medidasDeOc = (ocId: number) => {
  const oaIds = db.ocorrenciaAlunos.filter((x) => x.ocorrenciaId === ocId).map((x) => x.id)
  return db.medidas.filter((m) => oaIds.includes(m.ocorrenciaAlunoId))
}

const ocFull = (o: RawOc): T.Ocorrencia => ({
  ...o,
  categoria: find(db.categorias, o.categoriaId),
  turno: find(db.turnos, o.turnoId),
  registadaPor: quem(o.registadaPorId),
  alunos: db.ocorrenciaAlunos.filter((x) => x.ocorrenciaId === o.id).map((x) => ({
    ...x,
    aluno: alunoFull(find(db.alunos, x.alunoId)! as T.Aluno),
    medidas: db.medidas.filter((m) => m.ocorrenciaAlunoId === x.id).map(medidaFull),
  })),
  participantes: db.participantes.filter((p) => p.ocorrenciaId === o.id),
  contactos: db.contactos.filter((c) => c.ocorrenciaId === o.id).sort((a, b) => b.dataHora.localeCompare(a.dataHora)).map(contactoFull),
})
const ocResumo = (o: RawOc): T.OcorrenciaResumo => {
  const meds = medidasDeOc(o.id)
  return {
    id: o.id, dataHora: o.dataHora, local: o.local, gravidade: o.gravidade, categoria: find(db.categorias, o.categoriaId)!,
    turno: find(db.turnos, o.turnoId)!, anulada: o.anulada, registadaPor: quem(o.registadaPorId),
    alunos: db.ocorrenciaAlunos.filter((x) => x.ocorrenciaId === o.id).map((x) => alunoCurto(x.alunoId)),
    totalMedidas: meds.length, medidasPorCumprir: meds.filter(porCumprir).length,
  }
}
const contactoFull = (c: { id: number; alunoEncarregadoId: number; ocorrenciaId: number | null; dataHora: string; meio: T.MeioContacto; resumo: string; registadoPorId: number }): T.Contacto => {
  const ae = find(db.alunoEncarregados, c.alunoEncarregadoId)!
  return { id: c.id, alunoEncarregadoId: c.alunoEncarregadoId, ocorrenciaId: c.ocorrenciaId, dataHora: c.dataHora, meio: c.meio, resumo: c.resumo,
    registadoPor: quem(c.registadoPorId), alunoEncarregado: { ...ae, encarregado: find(db.encarregados, ae.encarregadoId)! } }
}
const linhaMedida = (m: RawMed): T.MedidaLinha => {
  const oa = find(db.ocorrenciaAlunos, m.ocorrenciaAlunoId)!
  return { ...medidaFull(m), aluno: alunoCurto(oa.alunoId), ocorrenciaId: oa.ocorrenciaId }
}

const ocVisiveis = (u: RawUser) => db.ocorrencias.filter((o) => u.perfil !== 'COORDENADOR' || o.turnoId === u.turnoId)
const audit = (u: RawUser, accao: T.AccaoAuditoria, entidade: T.EntidadeAuditada, entidadeId: number, detalhes?: unknown) =>
  db.auditoria.push({ id: nextId('auditoria'), utilizadorId: u.id, accao, entidade, entidadeId, dataHora: nowISO(), detalhes: detalhes ?? null })

function pagina<X>(lista: X[], q: Record<string, string>): T.Pagina<X> {
  const pageSize = Math.min(Math.max(Number(q.pageSize) || 10, 1), 100)
  const page = Math.max(Number(q.page) || 1, 1)
  return { items: lista.slice((page - 1) * pageSize, page * pageSize), total: lista.length, page, pageSize }
}
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// ---------- Autenticação ----------
route('POST', '/auth/login', (c) => {
  required(c.body, { identificador: 'o nome de utilizador', password: 'a palavra-passe' })
  const u = db.utilizadores.find((x) => x.identificador === String(c.body.identificador).trim())
  if (!u || u.password !== c.body.password) throw err(401, 'Utilizador ou palavra-passe incorrectos. Confira o que escreveu e tente de novo.')
  if (!u.activo) throw err(403, 'Esta conta está desactivada. Fale com o administrador.')
  return { token: `mock-${u.id}`, utilizador: publico(u) }
})
route('GET', '/auth/me', (c) => publico(logged(c)))
route('POST', '/auth/logout', () => ({ ok: true }))
route('POST', '/auth/password', (c) => {
  const u = logged(c)
  required(c.body, { atual: 'a palavra-passe actual', nova: 'a nova palavra-passe' })
  if (u.password !== c.body.atual) throw err(400, 'Há campos por corrigir.', { atual: 'A palavra-passe actual está incorrecta.' })
  if (String(c.body.nova).length < 8) throw err(400, 'Há campos por corrigir.', { nova: 'Use pelo menos 8 caracteres.' })
  u.password = c.body.nova
  save()
  return { ok: true }
})

// ---------- Catálogos simples ----------
function catalogo(path: string, tabela: 'turnos' | 'cursos' | 'classes' | 'categorias' | 'tiposMedida', campo: 'nome' | 'designacao', etiqueta: string) {
  route('GET', path, (c) => {
    logged(c)
    return [...(db[tabela] as any[])].sort((a, b) => String(a[campo]).localeCompare(String(b[campo]), 'pt', { numeric: true }))
  })
  route('POST', path, (c) => {
    need(c, 'ADMINISTRADOR')
    required(c.body, { [campo]: etiqueta })
    const valor = String(c.body[campo]).trim()
    if ((db[tabela] as any[]).some((x) => norm(x[campo]) === norm(valor))) throw err(409, 'Já existe um registo com este nome.', { [campo]: 'Já existe um registo com este nome.' })
    const row: any = { id: nextId(tabela), [campo]: valor }
    if (tabela === 'categorias') row.activa = true
    if (tabela === 'tiposMedida') row.activo = true
    ;(db[tabela] as any[]).push(row)
    save()
    return row
  })
  route('PATCH', `${path}/(\\d+)`, (c) => {
    need(c, 'ADMINISTRADOR')
    const row = find(db[tabela] as any[], Number(c.p[0]))
    if (!row) throw err(404, 'Registo não encontrado.')
    if (c.body[campo] !== undefined) {
      const valor = String(c.body[campo]).trim()
      if (!valor) throw err(400, 'Há campos por corrigir.', { [campo]: `Preencha ${etiqueta}.` })
      if ((db[tabela] as any[]).some((x) => x.id !== row.id && norm(x[campo]) === norm(valor))) throw err(409, 'Já existe um registo com este nome.', { [campo]: 'Já existe um registo com este nome.' })
      row[campo] = valor
    }
    if (typeof c.body.activa === 'boolean') row.activa = c.body.activa
    if (typeof c.body.activo === 'boolean') row.activo = c.body.activo
    save()
    return row
  })
}
catalogo('/turnos', 'turnos', 'nome', 'o nome do turno')
catalogo('/cursos', 'cursos', 'nome', 'o nome do curso')
catalogo('/classes', 'classes', 'designacao', 'a designação da classe')
catalogo('/categorias', 'categorias', 'nome', 'o nome da categoria')
catalogo('/tipos-medida', 'tiposMedida', 'nome', 'o nome do tipo de medida')

// ---------- Turmas ----------
route('GET', '/turmas', (c) => {
  logged(c)
  let l = db.turmas.map(turmaFull)
  if (c.q.turnoId) l = l.filter((t) => t.turnoId === Number(c.q.turnoId))
  if (c.q.cursoId) l = l.filter((t) => t.cursoId === Number(c.q.cursoId))
  if (c.q.classeId) l = l.filter((t) => t.classeId === Number(c.q.classeId))
  return l.sort((a, b) => `${a.classe?.designacao}${a.curso?.nome}${a.designacao}`.localeCompare(`${b.classe?.designacao}${b.curso?.nome}${b.designacao}`, 'pt', { numeric: true }))
})
function validarTurma(b: any, ignorarId?: number) {
  required(b, { designacao: 'a designação', anoLectivo: 'o ano lectivo', turnoId: 'o turno', cursoId: 'o curso', classeId: 'a classe' })
  const dup = db.turmas.some((t) => t.id !== ignorarId && norm(t.designacao) === norm(String(b.designacao)) && t.anoLectivo === String(b.anoLectivo).trim()
    && t.turnoId === Number(b.turnoId) && t.cursoId === Number(b.cursoId) && t.classeId === Number(b.classeId))
  if (dup) throw err(409, 'Já existe uma turma igual (mesma designação, ano lectivo, turno, curso e classe).')
}
route('POST', '/turmas', (c) => {
  need(c, 'ADMINISTRADOR')
  validarTurma(c.body)
  const t: T.Turma = { id: nextId('turmas'), designacao: String(c.body.designacao).trim(), anoLectivo: String(c.body.anoLectivo).trim(), turnoId: Number(c.body.turnoId), cursoId: Number(c.body.cursoId), classeId: Number(c.body.classeId) }
  db.turmas.push(t)
  save()
  return turmaFull(t)
})
route('PATCH', '/turmas/(\\d+)', (c) => {
  need(c, 'ADMINISTRADOR')
  const t = find(db.turmas, Number(c.p[0]))
  if (!t) throw err(404, 'Turma não encontrada.')
  const novo = { ...t, ...c.body }
  validarTurma(novo, t.id)
  Object.assign(t, { designacao: String(novo.designacao).trim(), anoLectivo: String(novo.anoLectivo).trim(), turnoId: Number(novo.turnoId), cursoId: Number(novo.cursoId), classeId: Number(novo.classeId) })
  save()
  return turmaFull(t)
})

// ---------- Utilizadores ----------
route('GET', '/utilizadores', (c) => { need(c, 'ADMINISTRADOR'); return db.utilizadores.map(publico) })
function validarUtilizador(b: any, ignorarId?: number, criar = false) {
  required(b, { nome: 'o nome', identificador: 'o nome de utilizador', perfil: 'o perfil', ...(criar ? { password: 'a palavra-passe inicial' } : {}) })
  if (db.utilizadores.some((u) => u.id !== ignorarId && u.identificador === String(b.identificador).trim())) throw err(409, 'Há campos por corrigir.', { identificador: 'Este nome de utilizador já existe.' })
  if (b.perfil === 'COORDENADOR' && !b.turnoId) throw err(400, 'Há campos por corrigir.', { turnoId: 'Escolha o turno do coordenador.' })
  if (b.password && String(b.password).length < 8) throw err(400, 'Há campos por corrigir.', { password: 'Use pelo menos 8 caracteres.' })
}
route('POST', '/utilizadores', (c) => {
  need(c, 'ADMINISTRADOR')
  validarUtilizador(c.body, undefined, true)
  const u: RawUser = { id: nextId('utilizadores'), nome: String(c.body.nome).trim(), identificador: String(c.body.identificador).trim(), password: c.body.password, perfil: c.body.perfil, activo: true, turnoId: c.body.perfil === 'COORDENADOR' ? Number(c.body.turnoId) : null }
  db.utilizadores.push(u)
  save()
  return publico(u)
})
route('PATCH', '/utilizadores/(\\d+)', (c) => {
  const admin = need(c, 'ADMINISTRADOR')
  const u = find(db.utilizadores, Number(c.p[0]))
  if (!u) throw err(404, 'Utilizador não encontrado.')
  const b = { ...u, ...c.body }
  validarUtilizador(b, u.id)
  if (u.id === admin.id && (c.body.activo === false || (c.body.perfil && c.body.perfil !== 'ADMINISTRADOR'))) throw err(400, 'Não pode desactivar a sua conta nem mudar o seu próprio perfil.')
  Object.assign(u, { nome: String(b.nome).trim(), identificador: String(b.identificador).trim(), perfil: b.perfil, activo: !!b.activo, turnoId: b.perfil === 'COORDENADOR' ? Number(b.turnoId) : null })
  if (c.body.password) u.password = c.body.password
  save()
  return publico(u)
})

// ---------- Alunos e encarregados ----------
route('GET', '/alunos', (c) => {
  logged(c)
  let l = db.alunos.map((a) => alunoFull(a))
  if (c.q.q) { const n = norm(c.q.q); l = l.filter((a) => norm(a.nomeCompleto).includes(n) || a.numeroProcesso.includes(c.q.q)) }
  if (c.q.turmaId) l = l.filter((a) => a.turmaId === Number(c.q.turmaId))
  if (c.q.turnoId) l = l.filter((a) => a.turma!.turnoId === Number(c.q.turnoId))
  if (c.q.cursoId) l = l.filter((a) => a.turma!.cursoId === Number(c.q.cursoId))
  if (c.q.classeId) l = l.filter((a) => a.turma!.classeId === Number(c.q.classeId))
  if (c.q.activo) l = l.filter((a) => a.activo === (c.q.activo === 'true'))
  l.sort((a, b) => a.nomeCompleto.localeCompare(b.nomeCompleto, 'pt'))
  return pagina(l, c.q)
})
route('GET', '/alunos/(\\d+)', (c) => {
  logged(c)
  const a = find(db.alunos, Number(c.p[0]))
  if (!a) throw err(404, 'Aluno não encontrado.')
  return { ...alunoFull(a), encarregados: encsDe(a.id) }
})
function validarAluno(b: any, ignorarId?: number) {
  required(b, { numeroProcesso: 'o número de processo', nomeCompleto: 'o nome completo', dataNascimento: 'a data de nascimento', turmaId: 'a turma' })
  if (db.alunos.some((a) => a.id !== ignorarId && a.numeroProcesso === String(b.numeroProcesso).trim())) throw err(409, 'Há campos por corrigir.', { numeroProcesso: 'Já existe um aluno com este número de processo.' })
  if (String(b.dataNascimento) > hoje()) throw err(400, 'Há campos por corrigir.', { dataNascimento: 'A data de nascimento não pode estar no futuro.' })
}
route('POST', '/alunos', (c) => {
  need(c, 'ADMINISTRADOR', 'COORDENADOR')
  validarAluno(c.body)
  const a = { id: nextId('alunos'), numeroProcesso: String(c.body.numeroProcesso).trim(), nomeCompleto: String(c.body.nomeCompleto).trim(), dataNascimento: c.body.dataNascimento, turmaId: Number(c.body.turmaId), activo: true }
  db.alunos.push(a)
  save()
  return alunoFull(a)
})
route('PATCH', '/alunos/(\\d+)', (c) => {
  need(c, 'ADMINISTRADOR', 'COORDENADOR')
  const a = find(db.alunos, Number(c.p[0]))
  if (!a) throw err(404, 'Aluno não encontrado.')
  const b = { ...a, ...c.body }
  validarAluno(b, a.id)
  Object.assign(a, { numeroProcesso: String(b.numeroProcesso).trim(), nomeCompleto: String(b.nomeCompleto).trim(), dataNascimento: b.dataNascimento, turmaId: Number(b.turmaId), activo: !!b.activo })
  save()
  return alunoFull(a)
})
route('GET', '/alunos/(\\d+)/historico', (c) => {
  const u = logged(c)
  const id = Number(c.p[0])
  if (!find(db.alunos, id)) throw err(404, 'Aluno não encontrado.')
  const vis = new Set(ocVisiveis(u).map((o) => o.id))
  const ocorrencias = db.ocorrenciaAlunos.filter((x) => x.alunoId === id && vis.has(x.ocorrenciaId)).map((x) => {
    const o = find(db.ocorrencias, x.ocorrenciaId)!
    return { ...ocFull(o), alunos: ocFull(o).alunos.filter((y) => y.alunoId === id) }
  }).sort((a, b) => b.dataHora.localeCompare(a.dataHora))
  const aeIds = db.alunoEncarregados.filter((x) => x.alunoId === id).map((x) => x.id)
  const contactos = db.contactos.filter((x) => aeIds.includes(x.alunoEncarregadoId)).map(contactoFull).sort((a, b) => b.dataHora.localeCompare(a.dataHora))
  return { ocorrencias, contactos }
})
route('POST', '/alunos/(\\d+)/encarregados', (c) => {
  need(c, 'ADMINISTRADOR', 'COORDENADOR')
  const alunoId = Number(c.p[0])
  if (!find(db.alunos, alunoId)) throw err(404, 'Aluno não encontrado.')
  required(c.body, { parentesco: 'o parentesco' })
  let encId = Number(c.body.encarregadoId) || 0
  if (!encId) {
    required(c.body, { nomeCompleto: 'o nome do encarregado', telefone: 'o telefone' })
    const e = { id: nextId('encarregados'), nomeCompleto: String(c.body.nomeCompleto).trim(), telefone: String(c.body.telefone).trim() }
    db.encarregados.push(e)
    encId = e.id
  }
  if (db.alunoEncarregados.some((x) => x.alunoId === alunoId && x.encarregadoId === encId)) throw err(409, 'Este encarregado já está associado ao aluno.')
  db.alunoEncarregados.push({ id: nextId('alunoEncarregados'), alunoId, encarregadoId: encId, parentesco: String(c.body.parentesco).trim() })
  save()
  return encsDe(alunoId)
})
route('GET', '/encarregados', (c) => {
  logged(c)
  let l = db.encarregados.map((e) => ({ ...e, alunos: db.alunoEncarregados.filter((x) => x.encarregadoId === e.id).map((x) => ({ ...alunoCurto(x.alunoId), parentesco: x.parentesco })) }))
  if (c.q.q) { const n = norm(c.q.q); l = l.filter((e) => norm(e.nomeCompleto).includes(n) || e.telefone.includes(c.q.q)) }
  l.sort((a, b) => a.nomeCompleto.localeCompare(b.nomeCompleto, 'pt'))
  return pagina(l, c.q)
})
route('POST', '/encarregados', (c) => {
  need(c, 'ADMINISTRADOR', 'COORDENADOR')
  required(c.body, { nomeCompleto: 'o nome completo', telefone: 'o telefone' })
  const e = { id: nextId('encarregados'), nomeCompleto: String(c.body.nomeCompleto).trim(), telefone: String(c.body.telefone).trim() }
  db.encarregados.push(e)
  save()
  return e
})
route('PATCH', '/encarregados/(\\d+)', (c) => {
  need(c, 'ADMINISTRADOR', 'COORDENADOR')
  const e = find(db.encarregados, Number(c.p[0]))
  if (!e) throw err(404, 'Encarregado não encontrado.')
  const b = { ...e, ...c.body }
  required(b, { nomeCompleto: 'o nome completo', telefone: 'o telefone' })
  e.nomeCompleto = String(b.nomeCompleto).trim()
  e.telefone = String(b.telefone).trim()
  save()
  return e
})

// ---------- Ocorrências ----------
route('GET', '/ocorrencias', (c) => {
  const u = logged(c)
  let l = ocVisiveis(u)
  if (c.q.incluirAnuladas !== 'true') l = l.filter((o) => !o.anulada)
  if (c.q.de) l = l.filter((o) => o.dataHora.slice(0, 10) >= c.q.de || new Date(o.dataHora) >= new Date(`${c.q.de}T00:00:00`))
  if (c.q.ate) l = l.filter((o) => new Date(o.dataHora) <= new Date(`${c.q.ate}T23:59:59`))
  if (c.q.turnoId) l = l.filter((o) => o.turnoId === Number(c.q.turnoId))
  if (c.q.categoriaId) l = l.filter((o) => o.categoriaId === Number(c.q.categoriaId))
  if (c.q.gravidade) l = l.filter((o) => o.gravidade === c.q.gravidade)
  if (c.q.alunoId) l = l.filter((o) => db.ocorrenciaAlunos.some((x) => x.ocorrenciaId === o.id && x.alunoId === Number(c.q.alunoId)))
  if (c.q.turmaId) l = l.filter((o) => db.ocorrenciaAlunos.some((x) => x.ocorrenciaId === o.id && find(db.alunos, x.alunoId)!.turmaId === Number(c.q.turmaId)))
  if (c.q.estadoMedida) l = l.filter((o) => medidasDeOc(o.id).some((m) => m.estado === c.q.estadoMedida))
  l = [...l].sort((a, b) => b.dataHora.localeCompare(a.dataHora))
  return pagina(l.map(ocResumo), c.q)
})
route('GET', '/ocorrencias/(\\d+)', (c) => {
  const u = logged(c)
  const o = find(db.ocorrencias, Number(c.p[0]))
  if (!o || !ocVisiveis(u).includes(o)) throw err(404, 'Ocorrência não encontrada.')
  return ocFull(o)
})
function validarOc(b: any) {
  required(b, { dataHora: 'a data e hora', local: 'o local', descricao: 'a descrição', gravidade: 'a gravidade', categoriaId: 'a categoria', turnoId: 'o turno' })
  const f: Record<string, string> = {}
  if (String(b.descricao).trim().length < 10) f.descricao = 'Descreva o que aconteceu com mais detalhe (pelo menos 10 caracteres).'
  if (new Date(b.dataHora).getTime() > Date.now() + 60000) f.dataHora = 'A data e hora não podem estar no futuro.'
  if (!Array.isArray(b.alunos) || b.alunos.length === 0) f.alunos = 'Associe pelo menos um aluno à ocorrência.'
  if (Object.keys(f).length) throw err(400, 'Há campos por corrigir.', f)
}
function gravarParticipantes(ocId: number, lista: any[]) {
  db.participantes = db.participantes.filter((p) => p.ocorrenciaId !== ocId)
  for (const p of lista ?? []) {
    if (!String(p.nome ?? '').trim()) continue
    db.participantes.push({ id: nextId('participantes'), ocorrenciaId: ocId, tipo: p.tipo, nome: String(p.nome).trim(), funcao: p.funcao, nota: p.nota ? String(p.nota).trim() : null, alunoId: p.alunoId ?? null })
  }
}
route('POST', '/ocorrencias', (c) => {
  const u = need(c, 'COORDENADOR')
  const b = { ...c.body, turnoId: u.turnoId ?? c.body.turnoId }
  validarOc(b)
  const o: RawOc = { id: nextId('ocorrencias'), dataHora: b.dataHora, local: String(b.local).trim(), descricao: String(b.descricao).trim(), gravidade: b.gravidade, categoriaId: Number(b.categoriaId), turnoId: Number(b.turnoId), registadaPorId: u.id, anulada: false, anuladaEm: null, motivoAnulacao: null }
  db.ocorrencias.push(o)
  const vistos = new Set<number>()
  for (const a of b.alunos) {
    if (vistos.has(a.alunoId)) continue
    vistos.add(a.alunoId)
    db.ocorrenciaAlunos.push({ id: nextId('ocorrenciaAlunos'), ocorrenciaId: o.id, alunoId: Number(a.alunoId), observacao: a.observacao ? String(a.observacao).trim() : null })
  }
  gravarParticipantes(o.id, b.participantes)
  audit(u, 'CRIAR', 'OCORRENCIA', o.id, { local: o.local })
  save()
  return ocFull(o)
})
route('PATCH', '/ocorrencias/(\\d+)', (c) => {
  const u = need(c, 'COORDENADOR')
  const o = find(db.ocorrencias, Number(c.p[0]))
  if (!o || !ocVisiveis(u).includes(o)) throw err(404, 'Ocorrência não encontrada.')
  if (o.anulada) throw err(400, 'Uma ocorrência anulada não pode ser alterada.')
  const b = { ...c.body, turnoId: o.turnoId }
  validarOc(b)
  const novos = new Set<number>(b.alunos.map((a: any) => Number(a.alunoId)))
  for (const oa of db.ocorrenciaAlunos.filter((x) => x.ocorrenciaId === o.id)) {
    if (!novos.has(oa.alunoId) && db.medidas.some((m) => m.ocorrenciaAlunoId === oa.id)) {
      throw err(400, 'Há campos por corrigir.', { alunos: `Não pode retirar ${find(db.alunos, oa.alunoId)!.nomeCompleto}: já tem medidas registadas nesta ocorrência.` })
    }
  }
  Object.assign(o, { dataHora: b.dataHora, local: String(b.local).trim(), descricao: String(b.descricao).trim(), gravidade: b.gravidade, categoriaId: Number(b.categoriaId) })
  db.ocorrenciaAlunos = db.ocorrenciaAlunos.filter((x) => x.ocorrenciaId !== o.id || novos.has(x.alunoId))
  for (const a of b.alunos) {
    const ex = db.ocorrenciaAlunos.find((x) => x.ocorrenciaId === o.id && x.alunoId === Number(a.alunoId))
    if (ex) ex.observacao = a.observacao ? String(a.observacao).trim() : null
    else db.ocorrenciaAlunos.push({ id: nextId('ocorrenciaAlunos'), ocorrenciaId: o.id, alunoId: Number(a.alunoId), observacao: a.observacao ? String(a.observacao).trim() : null })
  }
  gravarParticipantes(o.id, b.participantes)
  audit(u, 'ALTERAR', 'OCORRENCIA', o.id)
  save()
  return ocFull(o)
})
route('POST', '/ocorrencias/(\\d+)/anular', (c) => {
  const u = need(c, 'COORDENADOR')
  const o = find(db.ocorrencias, Number(c.p[0]))
  if (!o || !ocVisiveis(u).includes(o)) throw err(404, 'Ocorrência não encontrada.')
  required(c.body, { motivo: 'o motivo da anulação' })
  o.anulada = true
  o.anuladaEm = nowISO()
  o.motivoAnulacao = String(c.body.motivo).trim()
  audit(u, 'ANULAR', 'OCORRENCIA', o.id, { motivo: o.motivoAnulacao })
  save()
  return ocFull(o)
})

// ---------- Medidas ----------
route('POST', '/ocorrencia-alunos/(\\d+)/medidas', (c) => {
  const u = need(c, 'COORDENADOR')
  const oa = find(db.ocorrenciaAlunos, Number(c.p[0]))
  const o = oa && find(db.ocorrencias, oa.ocorrenciaId)
  if (!oa || !o || !ocVisiveis(u).includes(o)) throw err(404, 'Registo não encontrado.')
  if (o.anulada) throw err(400, 'Não se podem registar medidas numa ocorrência anulada.')
  required(c.body, { tipoMedidaId: 'o tipo de medida', descricao: 'a descrição', dataAplicacao: 'a data de aplicação' })
  if (c.body.prazo && c.body.prazo < c.body.dataAplicacao) throw err(400, 'Há campos por corrigir.', { prazo: 'O prazo não pode ser anterior à data de aplicação.' })
  const m: RawMed = { id: nextId('medidas'), ocorrenciaAlunoId: oa.id, tipoMedidaId: Number(c.body.tipoMedidaId), descricao: String(c.body.descricao).trim(), dataAplicacao: c.body.dataAplicacao, prazo: c.body.prazo || null, estado: 'PENDENTE', registadaPorId: u.id }
  db.medidas.push(m)
  db.historico.push({ id: nextId('historico'), medidaId: m.id, estadoAnterior: null, estadoNovo: 'PENDENTE', alteradoEm: nowISO(), alteradoPorId: u.id, nota: 'Medida registada' })
  audit(u, 'CRIAR', 'MEDIDA', m.id)
  save()
  return medidaFull(m)
})
route('PATCH', '/medidas/(\\d+)/estado', (c) => {
  const u = need(c, 'COORDENADOR')
  const m = find(db.medidas, Number(c.p[0]))
  if (!m) throw err(404, 'Medida não encontrada.')
  const oa = find(db.ocorrenciaAlunos, m.ocorrenciaAlunoId)!
  if (!ocVisiveis(u).some((o) => o.id === oa.ocorrenciaId)) throw err(404, 'Medida não encontrada.')
  required(c.body, { estado: 'o novo estado' })
  if (c.body.estado === m.estado) throw err(400, 'Há campos por corrigir.', { estado: 'A medida já está neste estado.' })
  if ((c.body.estado === 'NAO_CUMPRIDA' || c.body.estado === 'CANCELADA') && !String(c.body.nota ?? '').trim()) throw err(400, 'Há campos por corrigir.', { nota: 'Explique o motivo numa nota.' })
  db.historico.push({ id: nextId('historico'), medidaId: m.id, estadoAnterior: m.estado, estadoNovo: c.body.estado, alteradoEm: nowISO(), alteradoPorId: u.id, nota: c.body.nota ? String(c.body.nota).trim() : null })
  m.estado = c.body.estado
  audit(u, 'ALTERAR', 'MEDIDA', m.id, { estado: m.estado })
  save()
  return medidaFull(m)
})
route('GET', '/medidas', (c) => {
  const u = logged(c)
  const vis = new Set(ocVisiveis(u).filter((o) => !o.anulada).map((o) => o.id))
  let l = db.medidas.filter((m) => vis.has(find(db.ocorrenciaAlunos, m.ocorrenciaAlunoId)!.ocorrenciaId))
  if (c.q.grupo === 'porCumprir') l = l.filter(porCumprir)
  if (c.q.estado) l = l.filter((m) => m.estado === c.q.estado)
  if (c.q.prazo === 'atraso') l = l.filter(emAtraso)
  if (c.q.prazo === 'semana') { const lim = new Date(); lim.setDate(lim.getDate() + 7); const s = `${lim.getFullYear()}-${p2(lim.getMonth() + 1)}-${p2(lim.getDate())}`; l = l.filter((m) => porCumprir(m) && !!m.prazo && m.prazo <= s) }
  if (c.q.alunoId) l = l.filter((m) => find(db.ocorrenciaAlunos, m.ocorrenciaAlunoId)!.alunoId === Number(c.q.alunoId))
  l = [...l].sort((a, b) => (a.prazo ?? '9999').localeCompare(b.prazo ?? '9999'))
  return pagina(l.map(linhaMedida), c.q)
})

// ---------- Contactos, reuniões e notificações ----------
route('POST', '/contactos', (c) => {
  const u = need(c, 'COORDENADOR')
  required(c.body, { alunoEncarregadoId: 'o encarregado', dataHora: 'a data e hora', meio: 'o meio de contacto', resumo: 'o resumo' })
  if (!find(db.alunoEncarregados, Number(c.body.alunoEncarregadoId))) throw err(404, 'Encarregado não encontrado.')
  const ct = { id: nextId('contactos'), alunoEncarregadoId: Number(c.body.alunoEncarregadoId), ocorrenciaId: c.body.ocorrenciaId ? Number(c.body.ocorrenciaId) : null, dataHora: c.body.dataHora, meio: c.body.meio, resumo: String(c.body.resumo).trim(), registadoPorId: u.id }
  db.contactos.push(ct)
  save()
  return contactoFull(ct)
})
const reuniaoFull = (r: (typeof db.reunioes)[number]): T.Reuniao => ({
  ...r,
  aluno: r.alunoId ? { id: r.alunoId, nomeCompleto: find(db.alunos, r.alunoId)!.nomeCompleto } : null,
  encarregado: r.encarregadoId ? { id: r.encarregadoId, nomeCompleto: find(db.encarregados, r.encarregadoId)!.nomeCompleto } : null,
  agendadaPor: quem(r.agendadaPorId),
})
route('GET', '/reunioes', (c) => {
  const u = need(c, 'COORDENADOR')
  return db.reunioes.filter((r) => r.agendadaPorId === u.id).sort((a, b) => a.dataHora.localeCompare(b.dataHora)).map(reuniaoFull)
})
route('POST', '/reunioes', (c) => {
  const u = need(c, 'COORDENADOR')
  required(c.body, { dataHora: 'a data e hora', assunto: 'o assunto' })
  const r = { id: nextId('reunioes'), dataHora: c.body.dataHora, local: c.body.local ? String(c.body.local).trim() : null, assunto: String(c.body.assunto).trim(), participantes: c.body.participantes ? String(c.body.participantes).trim() : null, alunoId: c.body.alunoId ? Number(c.body.alunoId) : null, encarregadoId: c.body.encarregadoId ? Number(c.body.encarregadoId) : null, agendadaPorId: u.id }
  db.reunioes.push(r)
  db.notificacoes.push({ id: nextId('notificacoes'), utilizadorId: u.id, tipo: 'REUNIAO', mensagem: `Reunião «${r.assunto}» marcada.`, lembrarEm: r.dataHora, lida: false, lidaEm: null, reuniaoId: r.id, medidaId: null })
  save()
  return reuniaoFull(r)
})
route('GET', '/notificacoes', (c) => {
  const u = logged(c)
  return db.notificacoes.filter((n) => n.utilizadorId === u.id).sort((a, b) => Number(a.lida) - Number(b.lida) || b.lembrarEm.localeCompare(a.lembrarEm))
    .map((n): T.Notificacao => {
      const m = n.medidaId ? find(db.medidas, n.medidaId) : undefined
      const oa = m ? find(db.ocorrenciaAlunos, m.ocorrenciaAlunoId) : undefined
      return { id: n.id, tipo: n.tipo, mensagem: n.mensagem, lembrarEm: n.lembrarEm, lida: n.lida, lidaEm: n.lidaEm, reuniaoId: n.reuniaoId, medidaId: n.medidaId, ocorrenciaId: oa?.ocorrenciaId ?? null }
    })
})
route('POST', '/notificacoes/(\\d+)/lida', (c) => {
  const u = logged(c)
  const n = db.notificacoes.find((x) => x.id === Number(c.p[0]) && x.utilizadorId === u.id)
  if (!n) throw err(404, 'Notificação não encontrada.')
  n.lida = true
  n.lidaEm = nowISO()
  save()
  return { ok: true }
})

// ---------- Indicadores e relatórios ----------
route('GET', '/dashboard', (c) => {
  const u = need(c, 'COORDENADOR', 'DIRECCAO')
  const ocs = ocVisiveis(u).filter((o) => !o.anulada)
  const agora = new Date()
  const mesAtual = `${agora.getFullYear()}-${p2(agora.getMonth() + 1)}`
  const porMes: { mes: string; total: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(agora.getFullYear(), agora.getMonth() - i, 1)
    const mes = `${d.getFullYear()}-${p2(d.getMonth() + 1)}`
    porMes.push({ mes, total: ocs.filter((o) => { const x = new Date(o.dataHora); return `${x.getFullYear()}-${p2(x.getMonth() + 1)}` === mes }).length })
  }
  const cat = new Map<string, number>()
  for (const o of ocs) { const n = find(db.categorias, o.categoriaId)!.nome; cat.set(n, (cat.get(n) ?? 0) + 1) }
  const ids = new Set(ocs.map((o) => o.id))
  const meds = db.medidas.filter((m) => ids.has(find(db.ocorrenciaAlunos, m.ocorrenciaAlunoId)!.ocorrenciaId))
  const lim = new Date(); lim.setDate(lim.getDate() - 90)
  const cont = new Map<number, number>()
  for (const oa of db.ocorrenciaAlunos) {
    const o = find(db.ocorrencias, oa.ocorrenciaId)!
    if (ids.has(o.id) && new Date(o.dataHora) >= lim) cont.set(oa.alunoId, (cont.get(oa.alunoId) ?? 0) + 1)
  }
  const dados: T.DashboardDados = {
    ocorrenciasMes: porMes[porMes.length - 1].mes === mesAtual ? porMes[porMes.length - 1].total : 0,
    medidasPorCumprir: meds.filter(porCumprir).length,
    medidasEmAtraso: meds.filter(emAtraso).length,
    alunosReincidentes: [...cont.entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([id, total]) => ({ id, nomeCompleto: find(db.alunos, id)!.nomeCompleto, total })),
    porMes,
    porCategoria: [...cat.entries()].map(([nome, total]) => ({ nome, total })).sort((a, b) => b.total - a.total),
    prazos: meds.filter(porCumprir).filter((m) => m.prazo).sort((a, b) => a.prazo!.localeCompare(b.prazo!)).slice(0, 6).map(linhaMedida),
  }
  return dados
})
route('GET', '/admin/resumo', (c) => {
  need(c, 'ADMINISTRADOR')
  const r: T.ResumoAdmin = { utilizadoresActivos: db.utilizadores.filter((u) => u.activo).length, turmas: db.turmas.length, alunosActivos: db.alunos.filter((a) => a.activo).length, categorias: db.categorias.filter((x) => x.activa).length, tiposMedida: db.tiposMedida.filter((x) => x.activo).length }
  return r
})
route('GET', '/relatorios/ocorrencias-por-turma', (c) => {
  const u = need(c, 'COORDENADOR', 'DIRECCAO')
  let ocs = ocVisiveis(u).filter((o) => !o.anulada)
  if (c.q.de) ocs = ocs.filter((o) => new Date(o.dataHora) >= new Date(`${c.q.de}T00:00:00`))
  if (c.q.ate) ocs = ocs.filter((o) => new Date(o.dataHora) <= new Date(`${c.q.ate}T23:59:59`))
  const categorias = db.categorias.map((x) => x.nome)
  const mapa = new Map<number, Record<string, number>>()
  for (const o of ocs) {
    const cat = find(db.categorias, o.categoriaId)!.nome
    const turmas = new Set(db.ocorrenciaAlunos.filter((x) => x.ocorrenciaId === o.id).map((x) => find(db.alunos, x.alunoId)!.turmaId))
    for (const tid of turmas) {
      const r = mapa.get(tid) ?? {}
      r[cat] = (r[cat] ?? 0) + 1
      mapa.set(tid, r)
    }
  }
  const linhas = [...mapa.entries()].map(([turmaId, porCategoria]) => {
    const t = turmaFull(find(db.turmas, turmaId)!)
    return { turmaId, turma: `${t.classe?.designacao} ${t.curso?.nome} ${t.designacao} (${t.turno?.nome})`, total: Object.values(porCategoria).reduce((a, b) => a + b, 0), porCategoria }
  }).sort((a, b) => a.turma.localeCompare(b.turma, 'pt', { numeric: true }))
  const r: T.RelatorioTurmas = { categorias, linhas, total: ocs.length }
  return r
})
route('GET', '/auditoria', (c) => {
  need(c, 'ADMINISTRADOR')
  let l = db.auditoria
  if (c.q.entidade) l = l.filter((a) => a.entidade === c.q.entidade)
  l = [...l].sort((a, b) => b.dataHora.localeCompare(a.dataHora))
  return pagina(l.map((a): T.RegistoAuditoria => ({ id: a.id, utilizador: quem(a.utilizadorId), accao: a.accao, entidade: a.entidade, entidadeId: a.entidadeId, dataHora: a.dataHora, detalhes: a.detalhes })), c.q)
})
route('POST', '/mock/repor', () => { resetMock(); return { ok: true } })

export async function mockRequest<R>(method: string, path: string, q: Record<string, string>, body: unknown, token: string | null): Promise<R> {
  await delay(120)
  const user = token?.startsWith('mock-') ? find(db.utilizadores, Number(token.slice(5))) ?? null : null
  const publicas = ['/auth/login', '/mock/repor']
  if (!user && !publicas.includes(path)) throw err(401, 'Sessão inválida. Inicie sessão novamente.')
  if (user && !user.activo) throw err(401, 'Esta conta está desactivada.')
  if (user && user.perfil === 'DIRECCAO' && method !== 'GET' && !['/auth/logout', '/auth/password'].includes(path) && !/^\/notificacoes\/\d+\/lida$/.test(path)) {
    throw err(403, 'O perfil Direcção tem acesso apenas de leitura.')
  }
  for (const [m, re, h] of routes) {
    if (m !== method) continue
    const mt = re.exec(path)
    if (mt) return JSON.parse(JSON.stringify(h({ p: mt.slice(1), q, body: body ?? {}, user }) ?? null)) as R
  }
  throw err(404, 'Caminho não encontrado.')
}
