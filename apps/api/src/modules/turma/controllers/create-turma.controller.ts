import { FastifyReply, FastifyRequest } from "fastify";
import { createTurmaUseCase } from "../useCases/create-turma.useCase";
import {
	type CreateTurmaDTO,
	createTurmaSchema,
} from "../dto/create-turma.dto";

export const CreateTurmaController = async (
	request: FastifyRequest<{ Body: CreateTurmaDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createTurmaSchema.safeParse(request.body);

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
	const result = await createTurmaUseCase.execute(parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turma criada com sucesso.",
		data: result.value,
	});
};
