export const turmaSelect = {
  id: true,
  designacao: true,
  anoLectivo: true,
  turno: { select: { id: true, nome: true } },
  curso: { select: { id: true, nome: true } },
  classe: { select: { id: true, designacao: true } },
} as const;

export const alunoSelect = {
  id: true,
  numeroProcesso: true,
  nomeCompleto: true,
  dataNascimento: true,
  activo: true,
  turma: { select: turmaSelect },
} as const;