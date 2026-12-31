import { FastifyReply, FastifyRequest } from "fastify";
import { findAllEncarregadoUseCase } from "../useCases/find-all-encarregado.useCase";
import {
	ListEncarregadoParamsDTO,
	listEncarregadoParamsSchema,
} from "../dto/metadata.dto";

export const FindAllEncarregadoController = async (
	request: FastifyRequest<{ Querystring: ListEncarregadoParamsDTO }>,
	reply: FastifyReply,
) => {
	const parsedQueries = listEncarregadoParamsSchema.safeParse(request.query);

	if (!parsedQueries.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedQueries.error.issues,
		});
	}

	const path = request.url.split("?")[0];
	const result = await findAllEncarregadoUseCase.execute({
		page: parsedQueries.data.page,
		limit: parsedQueries.data.limit,
		path,
		search: parsedQueries.data.search,
		activo: parsedQueries.data.activo,
	});

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Encarregados de educação listados com sucesso.",
		data: result.value,
	});
};
