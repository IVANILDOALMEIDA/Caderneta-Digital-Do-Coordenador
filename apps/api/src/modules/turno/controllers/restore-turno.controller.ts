import { FastifyReply, FastifyRequest } from "fastify";
import { restoreTurnoUseCase } from "../useCases/restore-turno.useCase";
import { BaseTurnoParamDTO, baseTurnoParamSchema } from "../dto/metadate.dto";

export const RestoreTurnoController = async (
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

	const result = await restoreTurnoUseCase.execute(parsedParams.data.id);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turno reativado com sucesso.",
	});
};
