import { FastifyReply, FastifyRequest } from "fastify";
import { findAllMedidaUseCase } from "../useCases/find-all-medida.useCase";
import { MedidaParamDTO, medidaParamSchema } from "../dto/metadate.dto";

export const FindAllMedidaController = async (
	request: FastifyRequest<{ Querystring: MedidaParamDTO }>,
	reply: FastifyReply,
) => {
	const parsedQueries = medidaParamSchema.safeParse(request.query);

	if (!parsedQueries.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedQueries.error.issues,
		});
	}

	const path = request.url.split("?")[0];
	const result = await findAllMedidaUseCase.execute({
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
		message: "Medidas listadas com sucesso.",
		data: result.value,
	});
};
