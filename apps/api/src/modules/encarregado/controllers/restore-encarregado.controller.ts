import { FastifyReply, FastifyRequest } from "fastify";
import { restoreEncarregadoUseCase } from "../useCases/restore-encarregado.useCase";
import {
	BaseEncarregadoParamDTO,
	baseEncarregadoParamSchema,
} from "../dto/metadate.dto";

export const RestoreEncarregadoController = async (
	request: FastifyRequest<{ Params: BaseEncarregadoParamDTO }>,
	reply: FastifyReply,
) => {
	const parsedParams = baseEncarregadoParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const result = await restoreEncarregadoUseCase.execute(
		parsedParams.data.id,
	);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Encarregado reativado com sucesso.",
	});
};
