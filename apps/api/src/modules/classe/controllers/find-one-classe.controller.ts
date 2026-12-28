import { FastifyReply, FastifyRequest } from "fastify";
import { findOneClasseUseCase } from "../useCases/find-one-classe.useCase";
import { BaseClasseParamDTO, baseClasseParamSchema } from "../dto/metadate.dto";

export const FindOneClasseController = async (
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

	const classeId = parsedParams.data.id;
	const result = await findOneClasseUseCase.execute(classeId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Classe listada com sucesso.",
		data: result.value,
	});
};