import { FastifyReply, FastifyRequest } from "fastify";
import { findAllTurmaUseCase } from "../useCases/find-all-turma.useCase";
import { PaginationParams, paginationParamsSchema } from "@/shared/kernel/types/pagination.type";

export const FindAllTurmaController = async (
	request: FastifyRequest<{ Querystring: PaginationParams }>,
	reply: FastifyReply,
) => {
    const parsedQueries = paginationParamsSchema.safeParse(request.query);
		
	if (!parsedQueries.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedQueries.error.issues,
		});
	}
		
	const path = request.url.split("?")[0];
	const result = await findAllTurmaUseCase.execute({
		page: parsedQueries.data.page,
		limit: parsedQueries.data.limit,
		path,
	});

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