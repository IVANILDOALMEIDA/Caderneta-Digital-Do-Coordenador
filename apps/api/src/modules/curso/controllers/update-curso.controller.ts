import { FastifyReply, FastifyRequest } from "fastify";
import { updateCursoUseCase } from "../useCases/update-curso.useCase";
import {
	type UpdateCursoDTO,
	updateCursoSchema,
} from "../dto/update-curso.dto";
import { BaseCursoParamDTO, baseCursoParamSchema } from "../dto/metadate.dto";

export const UpdateCursoController = async (
	request: FastifyRequest<{
		Params: BaseCursoParamDTO;
		Body: UpdateCursoDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseCursoParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = updateCursoSchema.safeParse(request.body);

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
	const cursoId = parsedParams.data.id;
	const result = await updateCursoUseCase.execute(cursoId, parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Curso actualizado com sucesso.",
		data: result.value,
	});
};
