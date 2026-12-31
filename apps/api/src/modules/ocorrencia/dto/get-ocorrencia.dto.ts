import { z } from "zod";

export const getOcorrenciaParamsSchema = z.object({
	id: z.coerce
		.number({ error: "O identificador da ocorrência deve ser um número." })
		.int("O identificador da ocorrência deve ser um número inteiro.")
		.positive("O identificador da ocorrência deve ser um número positivo."),
});

export type GetOcorrenciaParamsDTO = z.infer<typeof getOcorrenciaParamsSchema>;
