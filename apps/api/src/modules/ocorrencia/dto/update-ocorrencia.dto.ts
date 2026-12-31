import { z } from "zod";
import { createOcorrenciaSchema } from "./create-ocorrencia.dto";
import { getOcorrenciaParamsSchema } from "./get-ocorrencia.dto";

// O parâmetro da rota é o mesmo da consulta: reutiliza-se em vez de duplicar
export const updateOcorrenciaParamsSchema = getOcorrenciaParamsSchema;

// Só os dados da própria ocorrência: os alunos e os participantes ficam de fora.
// Todos os campos são opcionais, mas tem de vir pelo menos um.
export const updateOcorrenciaSchema = createOcorrenciaSchema
	.pick({
		dataHora: true,
		local: true,
		descricao: true,
		gravidade: true,
		categoriaId: true,
		turnoId: true,
	})
	.partial()
	.refine(
		(dados) => Object.keys(dados).length > 0,
		"Indique pelo menos um campo a alterar.",
	);

export type UpdateOcorrenciaParamsDTO = z.infer<
	typeof updateOcorrenciaParamsSchema
>;
export type UpdateOcorrenciaDTO = z.infer<typeof updateOcorrenciaSchema>;
