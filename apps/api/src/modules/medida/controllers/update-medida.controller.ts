import { FastifyReply, FastifyRequest } from "fastify";
import { updateMedidaUseCase } from "../useCases/update-medida.useCase";
import {
	type UpdateMedidaDTO,
	updateMedidaSchema,
} from "../dto/update-medida.dto";
import { BaseMedidaParamDTO, baseMedidaParamSchema } from "../dto/metadate.dto";

export const UpdateMedidaController = async (
	request: FastifyRequest<{
		Params: BaseMedidaParamDTO;
		Body: UpdateMedidaDTO;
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

	const parsed = updateMedidaSchema.safeParse(request.body);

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
	const medidaId = parsedParams.data.id;
	const result = await updateMedidaUseCase.execute(medidaId, {
		userId: Number(request.user.sub),
		...parsed.data,
	});

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Medida actializada com sucesso.",
		data: result.value,
	});
};
