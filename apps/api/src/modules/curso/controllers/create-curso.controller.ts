import { FastifyReply, FastifyRequest } from "fastify";
import { createCursoUseCase } from "../useCases/create-curso.useCase";
import {
	type CreateCursoDTO,
	createCursoSchema,
} from "../dto/create-curso.dto";

export const CreateCursoController = async (
	request: FastifyRequest<{ Body: CreateCursoDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createCursoSchema.safeParse(request.body);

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
	const result = await createCursoUseCase.execute(parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Curso criado com sucesso.",
		data: result.value,
	});
};
