import { FastifyReply, FastifyRequest } from "fastify";
import { deleteTurnoUseCase } from "../useCases/delete-turno.useCase";
import { BaseTurnoParamDTO, baseTurnoParamSchema } from "../dto/metadate.dto";

export const DeleteTurnoController = async (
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

	const result = await deleteTurnoUseCase.execute(parsedParams.data.id);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turno apagado com sucesso.",
	});
};
