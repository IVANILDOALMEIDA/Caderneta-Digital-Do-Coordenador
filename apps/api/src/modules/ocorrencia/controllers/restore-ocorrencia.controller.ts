import { FastifyReply, FastifyRequest } from "fastify";
import { restoreOcorrenciaUseCase } from "../useCases/restore-ocorrencia.useCase";
import {
	type RestoreOcorrenciaParamsDTO,
	restoreOcorrenciaParamsSchema,
} from "../dto/restore-ocorrencia.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const RestoreOcorrenciaController = async (
	request: FastifyRequest<{ Params: RestoreOcorrenciaParamsDTO }>,
	reply: FastifyReply,
) => {
	const parsed = restoreOcorrenciaParamsSchema.safeParse(request.params);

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
		const result = await restoreOcorrenciaUseCase.execute(parsed.data.id);

		return reply.send({
			message: "Ocorrência restaurada com sucesso.",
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
