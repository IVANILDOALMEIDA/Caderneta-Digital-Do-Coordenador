import { FastifyReply, FastifyRequest } from "fastify";
import { findOneTipoMedidaUseCase } from "../useCases/find-one-tipo-medida.useCase";
import {
	BaseTipoMedidaParamDTO,
	baseTipoMedidaParamSchema,
} from "../dto/metadate.dto";

export const FindOneTipoMedidaController = async (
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

	const turnoId = parsedParams.data.id;
	const result = await findOneTipoMedidaUseCase.execute(turnoId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Tipo de medida listado com sucesso.",
		data: result.value,
	});
};
