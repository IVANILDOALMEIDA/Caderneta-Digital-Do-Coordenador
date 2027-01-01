import { FastifyReply, FastifyRequest } from "fastify";
import { getTurmaOcorrenciasUseCase } from "../useCases/get-turma-ocorrencias.useCase";
import {
	type GetTurmaOcorrenciasParamsDTO,
	getTurmaOcorrenciasParamsSchema,
} from "../dto/get-turma-ocorrencias.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const GetTurmaOcorrenciasController = async (
	request: FastifyRequest<{ Params: GetTurmaOcorrenciasParamsDTO }>,
	reply: FastifyReply,
) => {
	const parsed = getTurmaOcorrenciasParamsSchema.safeParse(request.params);

	if (!parsed.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsed.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}

	try {
		const result = await getTurmaOcorrenciasUseCase.execute(parsed.data.id);

		return reply.send({
			message: "Ocorrências da turma listadas com sucesso.",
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