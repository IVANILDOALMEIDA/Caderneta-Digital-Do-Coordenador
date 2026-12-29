import { z } from "zod";

export const getAlunoParamsSchema = z.object({
  id: z.coerce
    .number({ error: "O identificador do aluno deve ser um número." })
    .int("O identificador do aluno deve ser um número inteiro.")
    .positive("O identificador do aluno deve ser um número positivo."),
});

export type GetAlunoParams = z.infer<typeof getAlunoParamsSchema>;