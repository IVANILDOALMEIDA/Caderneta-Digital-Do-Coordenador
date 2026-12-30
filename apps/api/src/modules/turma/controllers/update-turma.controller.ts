import { FastifyReply, FastifyRequest } from "fastify";
import { updateTurmaUseCase } from "../useCases/update-turma.useCase";
import {
	type UpdateTurmaDTO,
	updateTurmaSchema,
} from "../dto/update-turma.dto";
import { BaseTurmaParamDTO, baseTurmaParamSchema } from "../dto/metadate.dto";

export const UpdateTurmaController = async (
	request: FastifyRequest<{
		Params: BaseTurmaParamDTO;
		Body: UpdateTurmaDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseTurmaParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = updateTurmaSchema.safeParse(request.body);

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
	const turmaId = parsedParams.data.id;
	const result = await updateTurmaUseCase.execute(turmaId, parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turma actualizada com sucesso.",
		data: result.value,
	});
};
