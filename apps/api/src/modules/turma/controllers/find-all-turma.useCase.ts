import { FastifyReply, FastifyRequest } from "fastify";
import { findAllTurmaUseCase } from "../useCases/find-all-turma.useCase";

export const FindAllTurmaController = async (
	request: FastifyRequest,
	reply: FastifyReply,
) => {
    // const parsedQueries = baseTurmaParamSchema.safeParse(request.params);

	// if (!parsedQueries.success) {
	// 	return reply.status(400).type("application/problem+json").send({
	// 		message: "Parâmetros de consulta inválidos",
	// 		issues: parsedQueries.error.issues,
	// 	});
	// }

	// const turmaId = parsedQueries.data.id;
	const result = await findAllTurmaUseCase.execute();

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turmas listadas com sucesso.",
		data: result.value,
	});
};