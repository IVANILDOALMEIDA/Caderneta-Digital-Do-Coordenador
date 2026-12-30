import { FastifyReply, FastifyRequest } from "fastify";
import { findOneParticipanteUseCase } from "../useCases/find-one-participante.useCase";
import {
	ParticipanteByIdParams,
	participanteByIdParamsSchema,
} from "../dto/metadate.dto";

export const FindOneParticipanteController = async (
	request: FastifyRequest<{ Params: ParticipanteByIdParams }>,
	reply: FastifyReply,
) => {
	const parsedParams = participanteByIdParamsSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const participanteId = parsedParams.data.id;
	const result = await findOneParticipanteUseCase.execute(participanteId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Participante listado com sucesso.",
		data: result.value,
	});
};
