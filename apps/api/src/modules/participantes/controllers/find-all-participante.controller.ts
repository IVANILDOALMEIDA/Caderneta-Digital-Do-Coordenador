import { FastifyReply, FastifyRequest } from "fastify";
import { findAllParticipanteUseCase } from "../useCases/find-all-participante.useCase";
import {
	BaseParticipanteParamDTO,
	baseParticipanteParamSchema,
	ListParticipantesQuery,
	listParticipantesQuerySchema,
} from "../dto/metadate.dto";

export const FindAllParticipanteController = async (
	request: FastifyRequest<{
		Params: BaseParticipanteParamDTO;
		Querystring: ListParticipantesQuery;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseParticipanteParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsedQueries = listParticipantesQuerySchema.safeParse(request.query);

	if (!parsedQueries.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedQueries.error.issues,
		});
	}

	const path = request.url.split("?")[0];
	const result = await findAllParticipanteUseCase.execute({
		page: parsedQueries.data.page,
		limit: parsedQueries.data.limit,
		path,
		ocorrenciaId: parsedParams.data.ocorrenciaId,
	});

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Participantes listados com sucesso.",
		data: result.value,
	});
};
