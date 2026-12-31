import { z } from "zod";
import { createOcorrenciaSchema } from "./create-ocorrencia.dto";
import { getOcorrenciaParamsSchema } from "./get-ocorrencia.dto";

// O parâmetro da rota é o mesmo da consulta: reutiliza-se em vez de duplicar
export const addAlunosOcorrenciaParamsSchema = getOcorrenciaParamsSchema;

// Reutiliza a lista de alunos do registo (mínimo 1, máximo 50, sem alunos
// repetidos, observação opcional), para o registo e a associação não divergirem
export const addAlunosOcorrenciaSchema = createOcorrenciaSchema.pick({
	alunos: true,
});

export type AddAlunosOcorrenciaParamsDTO = z.infer<
	typeof addAlunosOcorrenciaParamsSchema
>;
export type AddAlunosOcorrenciaDTO = z.infer<typeof addAlunosOcorrenciaSchema>;
