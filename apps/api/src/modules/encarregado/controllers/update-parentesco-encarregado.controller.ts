import { FastifyReply, FastifyRequest } from "fastify";
import { updateParentescoEncarregadoUseCase } from "../useCases/update-parentesco-encarregado.useCase";
import {
	type UpdateParentescoEncarregadoDTO,
	updateParentescoEncarregadoSchema,
} from "../dto/update-parentesco-encarregado.dto";
import {
	BaseEncarregadoParamDTO,
	baseEncarregadoParamSchema,
} from "../dto/metadata.dto";

export const UpdateParentescoEncarregadoController = async (
	request: FastifyRequest<{
		Params: BaseEncarregadoParamDTO;
		Body: UpdateParentescoEncarregadoDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseEncarregadoParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de rota inválidos.",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = updateParentescoEncarregadoSchema.safeParse(request.body);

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
	const result = await updateParentescoEncarregadoUseCase.execute(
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
		message: "Parentesco actualizado com sucesso.",
		data: result.value,
	});
};
