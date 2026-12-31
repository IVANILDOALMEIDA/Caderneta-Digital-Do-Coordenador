import { FastifyReply, FastifyRequest } from "fastify";
import { getOcorrenciaUseCase } from "../useCases/get-ocorrencia.useCase";
import {
	type GetOcorrenciaParamsDTO,
	getOcorrenciaParamsSchema,
} from "../dto/get-ocorrencia.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const GetOcorrenciaController = async (
	request: FastifyRequest<{ Params: GetOcorrenciaParamsDTO }>,
	reply: FastifyReply,
) => {
	const parsed = getOcorrenciaParamsSchema.safeParse(request.params);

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
		const result = await getOcorrenciaUseCase.execute(parsed.data.id);

		return reply.send({
			message: "Ocorrência obtida com sucesso.",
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
