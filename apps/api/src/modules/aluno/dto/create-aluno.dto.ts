import { z } from "zod";

const texto = (campo: string) =>
  z.string({
    error: (issue) =>
      issue.input === undefined
        ? `${campo} é obrigatório.`
        : `${campo} deve ser um texto.`,
  });

function paraData(valor: string): Date {
  return new Date(`${valor}T00:00:00.000Z`);
}

// Aceita só AAAA-MM-DD, existente (rejeita 2026-02-31) e não futura
function ehDataValidaNoPassado(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = paraData(valor);
  return (
    !Number.isNaN(data.getTime()) &&
    data.toISOString().startsWith(valor) &&
    data <= new Date()
  );
}

export const createAlunoSchema = z.object({
  numeroProcesso: texto("O número de processo")
    .trim()
    .min(1, "O número de processo é obrigatório.")
    .max(30, "O número de processo deve ter no máximo 30 caracteres."),
  nomeCompleto: texto("O nome completo")
    .trim()
    .min(3, "O nome completo deve ter pelo menos 3 caracteres.")
    .max(150, "O nome completo deve ter no máximo 150 caracteres."),
  dataNascimento: texto("A data de nascimento")
    .refine(
      ehDataValidaNoPassado,
      "A data de nascimento deve estar no formato AAAA-MM-DD (por exemplo, 2009-03-15), ser uma data real e não estar no futuro.",
    )
    .transform(paraData),
  turmaId: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "A turma é obrigatória."
          : "A turma deve ser indicada pelo seu identificador (número).",
    })
    .int("Escolha uma turma válida.")
    .positive("Escolha uma turma válida."),
});

export type CreateAlunoDTO = z.infer<typeof createAlunoSchema>;