import { FastifyReply, FastifyRequest } from "fastify";
import { updateOcorrenciaUseCase } from "../useCases/update-ocorrencia.useCase";
import {
	type UpdateOcorrenciaDTO,
	type UpdateOcorrenciaParamsDTO,
	updateOcorrenciaParamsSchema,
	updateOcorrenciaSchema,
} from "../dto/update-ocorrencia.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const UpdateOcorrenciaController = async (
	request: FastifyRequest<{
		Params: UpdateOcorrenciaParamsDTO;
		Body: UpdateOcorrenciaDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = updateOcorrenciaParamsSchema.safeParse(request.params);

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

	const parsedBody = updateOcorrenciaSchema.safeParse(request.body);

	if (!parsedBody.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsedBody.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}

	try {
		const result = await updateOcorrenciaUseCase.execute(
			parsedParams.data.id,
			parsedBody.data,
		);

		return reply.send({
			message: "Ocorrência actualizada com sucesso.",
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
