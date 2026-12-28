import { FastifyReply, FastifyRequest } from "fastify";
import { findAllTurnoUseCase } from "../useCases/find-all-turno.useCase";

export const FindAllTurnoController = async (
	request: FastifyRequest,
	reply: FastifyReply,
) => {
    // const parsedQueries = baseTurnoParamSchema.safeParse(request.params);

	// if (!parsedQueries.success) {
	// 	return reply.status(400).type("application/problem+json").send({
	// 		message: "Parâmetros de consulta inválidos",
	// 		issues: parsedQueries.error.issues,
	// 	});
	// }

	// const turnoId = parsedQueries.data.id;
	const result = await findAllTurnoUseCase.execute();

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turnos listados com sucesso.",
		data: result.value,
	});
};