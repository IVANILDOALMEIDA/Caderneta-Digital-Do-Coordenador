import { FastifyReply, FastifyRequest } from "fastify";
import { createOcorrenciaUseCase } from "../useCases/create-ocorrencia.useCase";
import {
	type CreateOcorrenciaDTO,
	createOcorrenciaSchema,
} from "../dto/create-ocorrencia.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const CreateOcorrenciaController = async (
	request: FastifyRequest<{ Body: CreateOcorrenciaDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createOcorrenciaSchema.safeParse(request.body);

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

	// O id do utilizador autenticado vem no campo "sub" do token (é uma string)
	const registadaPorId = Number(request.user.sub);

	if (!Number.isInteger(registadaPorId) || registadaPorId <= 0) {
		return reply
			.status(401)
			.type("application/problem+json")
			.send({ message: "Sessão inválida ou revogada." });
	}

	try {
		const result = await createOcorrenciaUseCase.execute(
			parsed.data,
			registadaPorId,
		);

		return reply.send({
			message: "Ocorrência registada com sucesso.",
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
