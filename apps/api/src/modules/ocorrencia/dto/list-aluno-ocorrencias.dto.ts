import { z } from "zod";
import { listOcorrenciasSchema } from "./list-ocorrencias.dto";

export const listAlunoOcorrenciasParamsSchema = z.object({
	id: z.coerce
		.number({ error: "O identificador do aluno deve ser um número." })
		.int("O identificador do aluno deve ser um número inteiro.")
		.positive("O identificador do aluno deve ser um número positivo."),
});

// Reutiliza os campos já validados da listagem geral, para os dois filtros
// não divergirem (paginação, datas, gravidade e categoria)
const { page, limit, dataInicio, dataFim, gravidade, categoriaId } =
	listOcorrenciasSchema.shape;

export const listAlunoOcorrenciasQuerySchema = z
	.object({ page, limit, dataInicio, dataFim, gravidade, categoriaId })
	.refine(
		(query) =>
			!query.dataInicio ||
			!query.dataFim ||
			query.dataInicio <= query.dataFim,
		{
			error: "A data de início não pode ser posterior à data de fim.",
			path: ["dataInicio"],
		},
	);

export type ListAlunoOcorrenciasParamsDTO = z.infer<
	typeof listAlunoOcorrenciasParamsSchema
>;
export type ListAlunoOcorrenciasQueryDTO = z.infer<
	typeof listAlunoOcorrenciasQuerySchema
>;
