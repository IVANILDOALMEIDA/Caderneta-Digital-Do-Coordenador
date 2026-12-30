import { FastifyReply, FastifyRequest } from "fastify";
import { findOneMedidaUseCase } from "../useCases/find-one-medida.useCase";
import { BaseMedidaParamDTO, baseMedidaParamSchema } from "../dto/metadate.dto";

export const FindOneMedidaController = async (
	request: FastifyRequest<{ Params: BaseMedidaParamDTO }>,
	reply: FastifyReply,
) => {
	const parsedParams = baseMedidaParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const medidaId = parsedParams.data.id;
	const result = await findOneMedidaUseCase.execute(medidaId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Medida listada com sucesso.",
		data: result.value,
	});
};
