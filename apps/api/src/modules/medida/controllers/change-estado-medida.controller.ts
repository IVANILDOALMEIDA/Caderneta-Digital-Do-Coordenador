import { FastifyReply, FastifyRequest } from "fastify";
import { restoreMedidaUseCase } from "../useCases/change-estado-medida.useCase";
import { BaseMedidaParamDTO, baseMedidaParamSchema } from "../dto/metadate.dto";
import {
	ChangeEstadoMedidaDTO,
	changeEstadoMedidaSchema,
} from "../dto/change-medida.dto";

export const ChangeEstadoMedidaController = async (
	request: FastifyRequest<{
		Params: BaseMedidaParamDTO;
		Body: ChangeEstadoMedidaDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseMedidaParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = changeEstadoMedidaSchema.safeParse(request.body);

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

	const result = await restoreMedidaUseCase.execute(parsedParams.data.id, {
		...parsed.data,
		userId: Number(request.user.sub),
	});

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Estado da medida alterado com sucesso.",
	});
};
