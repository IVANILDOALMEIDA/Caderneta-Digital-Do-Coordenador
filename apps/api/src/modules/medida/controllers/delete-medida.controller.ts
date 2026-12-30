import { FastifyReply, FastifyRequest } from "fastify";
import { deleteMedidaUseCase } from "../useCases/delete-medida.useCase";
import { BaseMedidaParamDTO, baseMedidaParamSchema } from "../dto/metadate.dto";

export const DeleteMedidaController = async (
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

	const result = await deleteMedidaUseCase.execute(parsedParams.data.id);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Medida apagada com sucesso.",
	});
};
