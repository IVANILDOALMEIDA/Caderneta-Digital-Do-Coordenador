import { FastifyReply, FastifyRequest } from "fastify";
import { updateParticipanteUseCase } from "../useCases/update-participante.useCase";
import {
	type UpdateParticipanteDTO,
	updateParticipanteSchema,
} from "../dto/update-participante.dto";
import {
	BaseParticipanteParamDTO,
	baseParticipanteParamSchema,
	ParticipanteByIdParams,
	participanteByIdParamsSchema,
} from "../dto/metadate.dto";

export const UpdateParticipanteController = async (
	request: FastifyRequest<{
		Params: ParticipanteByIdParams;
		Body: UpdateParticipanteDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = participanteByIdParamsSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = updateParticipanteSchema.safeParse(request.body);

	if (!parsed.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsed.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}
	const { id: participanteId, ocorrenciaId } = parsedParams.data;
	const result = await updateParticipanteUseCase.execute(
		participanteId,
		ocorrenciaId,
		parsed.data,
	);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Participante actualizado com sucesso.",
		data: result.value,
	});
};
