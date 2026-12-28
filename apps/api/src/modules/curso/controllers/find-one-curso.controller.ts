import { FastifyReply, FastifyRequest } from "fastify";
import { findOneCursoUseCase } from "../useCases/find-one-curso.useCase";
import { BaseCursoParamDTO, baseCursoParamSchema } from "../dto/metadate.dto";

export const FindOneCursoController = async (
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

	const cursoId = parsedParams.data.id;
	const result = await findOneCursoUseCase.execute(cursoId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Curso listado com sucesso.",
		data: result.value,
	});
};