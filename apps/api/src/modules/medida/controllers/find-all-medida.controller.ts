import type { FastifyReply, FastifyRequest } from "fastify";
import { findAllMedidaUseCase } from "../useCases/find-all-medida.useCase";
import {
	type ListMedidaParamDTO,
	listMedidasSchema,
} from "../dto/metadata.dto";

export const FindAllMedidaController = async (
	request: FastifyRequest<{ Querystring: ListMedidaParamDTO }>,
	reply: FastifyReply,
) => {
	const parsedQueries = listMedidasSchema.safeParse(request.query);

	if (!parsedQueries.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedQueries.error.issues,
		});
	}

	const path = request.url.split("?")[0];
	const {
		page,
		limit,
		estado,
		tipoMedidaId,
		ocorrenciaId,
		alunoId,
		atrasada,
		pendenteOuAtrasada,
	} = parsedQueries.data;

	const result = await findAllMedidaUseCase.execute({
		page,
		limit,
		path,
		estado,
		tipoMedidaId,
		ocorrenciaId,
		alunoId,
		atrasada,
		pendenteOuAtrasada,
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
