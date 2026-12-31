import { FastifyReply, FastifyRequest } from "fastify";
import { desactivarEncarregadoUseCase } from "../useCases/desactivar-encarregado.useCase";
import {
	BaseEncarregadoParamDTO,
	baseEncarregadoParamSchema,
} from "../dto/metadata.dto";

export const DesactivarEncarregadoController = async (
	request: FastifyRequest<{ Params: BaseEncarregadoParamDTO }>,
	reply: FastifyReply,
) => {
	const parsedParams = baseEncarregadoParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetro de rota inválido.",
			issues: parsedParams.error.issues,
		});
	}

	const result = await desactivarEncarregadoUseCase.execute(
		parsedParams.data.id,
	);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Encarregado de educação desactivado com sucesso.",
		data: result.value,
	});
};
