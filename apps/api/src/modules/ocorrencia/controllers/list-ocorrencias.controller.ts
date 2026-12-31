import { FastifyReply, FastifyRequest } from "fastify";
import { listOcorrenciasUseCase } from "../useCases/list-ocorrencias.useCase";
import {
	type ListOcorrenciasDTO,
	listOcorrenciasSchema,
} from "../dto/list-ocorrencias.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const ListOcorrenciasController = async (
	request: FastifyRequest<{ Querystring: ListOcorrenciasDTO }>,
	reply: FastifyReply,
) => {
	const parsed = listOcorrenciasSchema.safeParse(request.query);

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
		const result = await listOcorrenciasUseCase.execute(parsed.data);

		return reply.send({
			message: "Ocorrências listadas com sucesso.",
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
