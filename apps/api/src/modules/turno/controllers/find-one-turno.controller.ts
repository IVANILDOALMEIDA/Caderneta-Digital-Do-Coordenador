import { FastifyReply, FastifyRequest } from "fastify";
import { findOneTurnoUseCase } from "../useCases/find-one-turno.useCase";
import { BaseTurnoParamDTO, baseTurnoParamSchema } from "../dto/metadate.dto";

export const FindOneTurnoController = async (
	request: FastifyRequest<{ Params: BaseTurnoParamDTO }>,
	reply: FastifyReply,
) => {
    const parsedParams = baseTurnoParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const turnoId = parsedParams.data.id;
	const result = await findOneTurnoUseCase.execute(turnoId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turno listado com sucesso.",
		data: result.value,
	});
};