import { z } from "zod";

const idOpcional = (campo: string) =>
  z.coerce
    .number({ error: `${campo} deve ser um número.` })
    .int(`${campo} deve ser um número inteiro.`)
    .positive(`${campo} deve ser um número positivo.`)
    .optional();

export const listAlunosSchema = z.object({
  nome: z
    .string()
    .trim()
    .optional()
    .transform((valor) => (valor ? valor : undefined)),
  turnoId: idOpcional("O turno"),
  cursoId: idOpcional("O curso"),
  classeId: idOpcional("A classe"),
  turmaId: idOpcional("A turma"),
  // Por omissão só aparecem alunos activos
  activo: z
    .enum(["true", "false"], { error: "O filtro 'activo' deve ser true ou false." })
    .optional()
    .transform((valor) => (valor === undefined ? true : valor === "true")),
  pagina: z.coerce.number().int().min(1, "A página deve ser 1 ou superior.").default(1),
  limite: z.coerce
    .number()
    .int()
    .min(1, "O limite deve ser 1 ou superior.")
    .max(100, "O limite máximo é 100.")
    .default(20),
});

export type ListAlunosDTO = z.infer<typeof listAlunosSchema>;
