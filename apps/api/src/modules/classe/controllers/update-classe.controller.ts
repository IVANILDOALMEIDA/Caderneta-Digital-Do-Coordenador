import { FastifyReply, FastifyRequest } from "fastify";
import { updateClasseUseCase } from "../useCases/update-classe.useCase";
import {
	type UpdateClasseDTO,
	updateClasseSchema,
} from "../dto/update-classe.dto";
import { BaseClasseParamDTO, baseClasseParamSchema } from "../dto/metadate.dto";

export const UpdateClasseController = async (
	request: FastifyRequest<{
		Params: BaseClasseParamDTO;
		Body: UpdateClasseDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseClasseParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = updateClasseSchema.safeParse(request.body);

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
	const classeId = parsedParams.data.id;
	const result = await updateClasseUseCase.execute(classeId, parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Classe actualizada com sucesso.",
		data: result.value,
	});
};
