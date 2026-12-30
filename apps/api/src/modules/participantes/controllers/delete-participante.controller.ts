import { FastifyReply, FastifyRequest } from "fastify";
import { deleteParticipanteUseCase } from "../useCases/delete-participante.useCase";
import {
	ParticipanteByIdParams,
	participanteByIdParamsSchema,
} from "../dto/metadate.dto";

export const DeleteParticipanteController = async (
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
	const { id, ocorrenciaId } = parsedParams.data;
	const result = await deleteParticipanteUseCase.execute(id, ocorrenciaId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Participante apagado com sucesso.",
	});
};
