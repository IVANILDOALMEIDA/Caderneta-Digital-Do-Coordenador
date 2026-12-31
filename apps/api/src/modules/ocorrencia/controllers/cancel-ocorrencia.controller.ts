import { FastifyReply, FastifyRequest } from "fastify";
import { cancelOcorrenciaUseCase } from "../useCases/cancel-ocorrencia.useCase";
import {
	type CancelOcorrenciaDTO,
	type CancelOcorrenciaParamsDTO,
	cancelOcorrenciaParamsSchema,
	cancelOcorrenciaSchema,
} from "../dto/cancel-ocorrencia.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const CancelOcorrenciaController = async (
	request: FastifyRequest<{
		Params: CancelOcorrenciaParamsDTO;
		Body: CancelOcorrenciaDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = cancelOcorrenciaParamsSchema.safeParse(request.params);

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

	const parsedBody = cancelOcorrenciaSchema.safeParse(request.body);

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
		const result = await cancelOcorrenciaUseCase.execute(
			parsedParams.data.id,
			parsedBody.data,
		);

		return reply.send({
			message: "Ocorrência anulada com sucesso.",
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
