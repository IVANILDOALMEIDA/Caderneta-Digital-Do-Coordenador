import { FastifyReply, FastifyRequest } from "fastify";
import { createClasseUseCase } from "../useCases/create-classe.useCase";
import {
	type CreateClasseDTO,
	createClasseSchema,
} from "../dto/create-classe.dto";

export const CreateClasseController = async (
	request: FastifyRequest<{ Body: CreateClasseDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createClasseSchema.safeParse(request.body);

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
	const result = await createClasseUseCase.execute(parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Classe criada com sucesso.",
		data: result.value,
	});
};
