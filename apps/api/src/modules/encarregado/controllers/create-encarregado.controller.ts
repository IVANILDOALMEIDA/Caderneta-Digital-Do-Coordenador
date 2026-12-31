import { FastifyReply, FastifyRequest } from "fastify";
import { createEncarregadoUseCase } from "../useCases/create-encarregado.useCase";
import {
	type CreateEncarregadoDTO,
	createEncarregadoSchema,
} from "../dto/create-encarregado.dto";

export const CreateEncarregadoController = async (
	request: FastifyRequest<{ Body: CreateEncarregadoDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createEncarregadoSchema.safeParse(request.body);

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
	const result = await createEncarregadoUseCase.execute(parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Encarregado de educação criado com sucesso.",
		data: result.value,
	});
};
