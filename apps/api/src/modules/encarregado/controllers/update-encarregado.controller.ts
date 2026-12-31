import { FastifyReply, FastifyRequest } from "fastify";
import { updateEncarregadoUseCase } from "../useCases/update-encarregado.useCase";
import {
	type UpdateEncarregadoDTO,
	updateEncarregadoSchema,
} from "../dto/update-encarregado.dto";
import {
	BaseEncarregadoParamDTO,
	baseEncarregadoParamSchema,
} from "../dto/metadata.dto";

export const UpdateEncarregadoController = async (
	request: FastifyRequest<{
		Params: BaseEncarregadoParamDTO;
		Body: UpdateEncarregadoDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseEncarregadoParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetro de rota inválido.",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = updateEncarregadoSchema.safeParse(request.body);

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
	const encarregadoId = parsedParams.data.id;
	const result = await updateEncarregadoUseCase.execute(
		encarregadoId,
		parsed.data,
	);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Encarregado de educação actualizado com sucesso.",
		data: result.value,
	});
};
