import { FastifyReply, FastifyRequest } from "fastify";
import { updateTipoMedidaUseCase } from "../useCases/update-tipo-medida.useCase";
import {
	type UpdateTipoMedidaDTO,
	updateTipoMedidaSchema,
} from "../dto/update-tipo-medida.dto";
import {
	BaseTipoMedidaParamDTO,
	baseTipoMedidaParamSchema,
} from "../dto/metadate.dto";

export const UpdateTipoMedidaController = async (
	request: FastifyRequest<{
		Params: BaseTipoMedidaParamDTO;
		Body: UpdateTipoMedidaDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseTipoMedidaParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = updateTipoMedidaSchema.safeParse(request.body);

	if (!parsed.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsed.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}
	const turnoId = parsedParams.data.id;
	const result = await updateTipoMedidaUseCase.execute(turnoId, parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Tipo de medida actializado com sucesso.",
		data: result.value,
	});
};
