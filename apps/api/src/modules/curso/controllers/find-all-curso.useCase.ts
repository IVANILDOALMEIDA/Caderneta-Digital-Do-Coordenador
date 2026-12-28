import { FastifyReply, FastifyRequest } from "fastify";
import { findAllCursoUseCase } from "../useCases/find-all-curso.useCase";

export const FindAllCursoController = async (
	request: FastifyRequest,
	reply: FastifyReply,
) => {
    // const parsedQueries = baseCursoParamSchema.safeParse(request.params);

	// if (!parsedQueries.success) {
	// 	return reply.status(400).type("application/problem+json").send({
	// 		message: "Parâmetros de consulta inválidos",
	// 		issues: parsedQueries.error.issues,
	// 	});
	// }

	// const cursoId = parsedQueries.data.id;
	const result = await findAllCursoUseCase.execute();

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Cursos listados com sucesso.",
		data: result.value,
	});
};