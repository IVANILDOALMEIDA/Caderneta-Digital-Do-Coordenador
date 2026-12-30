import { FastifyReply, FastifyRequest } from "fastify";
import { createMedidaUseCase } from "../useCases/create-medida.useCase";
import {
	type CreateMedidaDTO,
	createMedidaSchema,
} from "../dto/create-medida.dto";

export const CreateMedidaController = async (
	request: FastifyRequest<{ Body: CreateMedidaDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createMedidaSchema.safeParse(request.body);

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
	const result = await createMedidaUseCase.execute({
		userId: Number(request.user.sub),
		...parsed.data,
	});

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Medida criada com sucesso.",
		data: result.value,
	});
};
