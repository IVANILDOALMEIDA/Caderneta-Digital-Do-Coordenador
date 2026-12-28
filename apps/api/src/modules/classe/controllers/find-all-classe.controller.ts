import { FastifyReply, FastifyRequest } from "fastify";
import { findAllClasseUseCase } from "../useCases/find-all-classe.useCase";

export const FindAllClasseController = async (
	_request: FastifyRequest,
	reply: FastifyReply,
) => {
    // const parsedQueries = baseClasseParamSchema.safeParse(request.params);

	// if (!parsedQueries.success) {
	// 	return reply.status(400).type("application/problem+json").send({
	// 		message: "Parâmetros de consulta inválidos",
	// 		issues: parsedQueries.error.issues,
	// 	});
	// }

	// const classeId = parsedQueries.data.id;
	const result = await findAllClasseUseCase.execute();

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Classes listadas com sucesso.",
		data: result.value,
	});
};