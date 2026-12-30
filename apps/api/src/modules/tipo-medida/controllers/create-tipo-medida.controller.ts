import { FastifyReply, FastifyRequest } from "fastify";
import { createTipoMedidaUseCase } from "../useCases/create-tipo-medida.useCase";
import {
	type CreateTipoMedidaDTO,
	createTipoMedidaSchema,
} from "../dto/create-tipo-medida.dto";

export const CreateTipoMedidaController = async (
	request: FastifyRequest<{ Body: CreateTipoMedidaDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createTipoMedidaSchema.safeParse(request.body);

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
	const result = await createTipoMedidaUseCase.execute(parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Tipo de medida criado com sucesso.",
		data: result.value,
	});
};
