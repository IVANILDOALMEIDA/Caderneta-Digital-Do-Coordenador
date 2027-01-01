import { z } from "zod";

export const getTurmaOcorrenciasParamsSchema = z.object({
	id: z.coerce
		.number({ error: "O identificador da turma deve ser um número." })
		.int("O identificador da turma deve ser um número inteiro.")
		.positive("O identificador da turma deve ser um número positivo."),
});

export type GetTurmaOcorrenciasParamsDTO = z.infer<typeof getTurmaOcorrenciasParamsSchema>;