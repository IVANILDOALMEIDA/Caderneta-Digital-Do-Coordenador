import { FastifyReply, FastifyRequest } from "fastify";
import { deleteTipoMedidaUseCase } from "../useCases/delete-tipo-medida.useCase";
import {
	BaseTipoMedidaParamDTO,
	baseTipoMedidaParamSchema,
} from "../dto/metadate.dto";

export const DeleteTipoMedidaController = async (
	request: FastifyRequest<{ Params: BaseTipoMedidaParamDTO }>,
	reply: FastifyReply,
) => {
	const parsedParams = baseTipoMedidaParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const result = await deleteTipoMedidaUseCase.execute(parsedParams.data.id);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Tipo de medida apagado com sucesso.",
	});
};
