import { FastifyReply, FastifyRequest } from "fastify";
import { findOneEncarregadoUseCase } from "../useCases/find-one-encarregado.useCase";
import {
	BaseEncarregadoParamDTO,
	baseEncarregadoParamSchema,
} from "../dto/metadata.dto";

export const FindOneEncarregadoController = async (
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

	const encarregadoId = parsedParams.data.id;
	const result = await findOneEncarregadoUseCase.execute(encarregadoId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Encarregado de educação encontrado com sucesso.",
		data: result.value,
	});
};
