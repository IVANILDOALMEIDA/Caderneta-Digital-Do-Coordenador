import { z } from "zod";
import { getOcorrenciaParamsSchema } from "./get-ocorrencia.dto";

// O parâmetro da rota é o mesmo da consulta: reutiliza-se em vez de duplicar
export const cancelOcorrenciaParamsSchema = getOcorrenciaParamsSchema;

export const cancelOcorrenciaSchema = z.object({
	motivo: z
		.string({
			error: (issue) =>
				issue.input === undefined
					? "O motivo da anulação é obrigatório."
					: "O motivo da anulação deve ser um texto.",
		})
		.trim()
		.min(
			5,
			"O motivo da anulação deve ter pelo menos 5 caracteres. Explique porque a ocorrência é anulada.",
		)
		.max(500, "O motivo da anulação deve ter no máximo 500 caracteres."),
});

export type CancelOcorrenciaParamsDTO = z.infer<
	typeof cancelOcorrenciaParamsSchema
>;
export type CancelOcorrenciaDTO = z.infer<typeof cancelOcorrenciaSchema>;
