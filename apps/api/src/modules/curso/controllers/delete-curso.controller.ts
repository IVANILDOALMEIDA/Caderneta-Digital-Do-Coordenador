import { FastifyReply, FastifyRequest } from "fastify";
import { deleteCursoUseCase } from "../useCases/delete-curso.useCase";
import { BaseCursoParamDTO, baseCursoParamSchema } from "../dto/metadate.dto";

export const DeleteCursoController = async (
	request: FastifyRequest<{ Params: BaseCursoParamDTO }>,
	reply: FastifyReply,
) => {
	const parsedParams = baseCursoParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const result = await deleteCursoUseCase.execute(parsedParams.data.id);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Curso apagado com sucesso.",
	});
};
