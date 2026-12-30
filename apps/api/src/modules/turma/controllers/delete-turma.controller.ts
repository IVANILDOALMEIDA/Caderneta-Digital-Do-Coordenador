import { FastifyReply, FastifyRequest } from "fastify";
import { deleteTurmaUseCase } from "../useCases/delete-turma.useCase";
import { BaseTurmaParamDTO, baseTurmaParamSchema } from "../dto/metadate.dto";

export const DeleteTurmaController = async (
	request: FastifyRequest<{ Params: BaseTurmaParamDTO }>,
	reply: FastifyReply,
) => {
	const parsedParams = baseTurmaParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const result = await deleteTurmaUseCase.execute(parsedParams.data.id);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turma apagada com sucesso.",
	});
};
