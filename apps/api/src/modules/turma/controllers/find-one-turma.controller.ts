import { FastifyReply, FastifyRequest } from "fastify";
import { findOneTurmaUseCase } from "../useCases/find-one-turma.useCase";
import { BaseTurmaParamDTO, baseTurmaParamSchema } from "../dto/metadate.dto";

export const FindOneTurmaController = async (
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

	const turmaId = parsedParams.data.id;
	const result = await findOneTurmaUseCase.execute(turmaId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turma listada com sucesso.",
		data: result.value,
	});
};