import { FastifyReply, FastifyRequest } from "fastify";
import { listAlunoOcorrenciasUseCase } from "../useCases/list-aluno-ocorrencias.useCase";
import {
	type ListAlunoOcorrenciasParamsDTO,
	type ListAlunoOcorrenciasQueryDTO,
	listAlunoOcorrenciasParamsSchema,
	listAlunoOcorrenciasQuerySchema,
} from "../dto/list-aluno-ocorrencias.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const ListAlunoOcorrenciasController = async (
	request: FastifyRequest<{
		Params: ListAlunoOcorrenciasParamsDTO;
		Querystring: ListAlunoOcorrenciasQueryDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = listAlunoOcorrenciasParamsSchema.safeParse(
		request.params,
	);

	if (!parsedParams.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsedParams.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}

	const parsedQuery = listAlunoOcorrenciasQuerySchema.safeParse(
		request.query,
	);

	if (!parsedQuery.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsedQuery.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}

	try {
		const result = await listAlunoOcorrenciasUseCase.execute(
			parsedParams.data.id,
			parsedQuery.data,
		);

		return reply.send({
			message: "Histórico de ocorrências do aluno listado com sucesso.",
			data: result,
		});
	} catch (error) {
		if (error instanceof AppError) {
			return reply
				.status(error.statusCode)
				.type("application/problem+json")
				.send({ message: error.message });
		}
		throw error;
	}
};
