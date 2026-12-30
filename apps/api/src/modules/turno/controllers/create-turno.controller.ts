import { FastifyReply, FastifyRequest } from "fastify";
import { createTurnoUseCase } from "../useCases/create-turno.useCase";
import {
	type CreateTurnoDTO,
	createTurnoSchema,
} from "../dto/create-turno.dto";

export const CreateTurnoController = async (
	request: FastifyRequest<{ Body: CreateTurnoDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createTurnoSchema.safeParse(request.body);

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
	const result = await createTurnoUseCase.execute(parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turno criado com sucesso.",
		data: result.value,
	});
};
