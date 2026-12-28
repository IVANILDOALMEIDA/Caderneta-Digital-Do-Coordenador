import { FastifyReply, FastifyRequest } from "fastify";
import { restoreClasseUseCase } from "../useCases/restore-classe.useCase";
import { BaseClasseParamDTO, baseClasseParamSchema } from "../dto/metadate.dto";

export const RestoreClasseController = async (
	request: FastifyRequest<{ Params: BaseClasseParamDTO }>,
	reply: FastifyReply,
) => {
   const parsedParams = baseClasseParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const result = await restoreClasseUseCase.execute(parsedParams.data.id);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Classe reativada com sucesso."
	});
};