import type { FastifyReply, FastifyRequest } from "fastify";
import {
	type EncarregadoAlunoParamDTO,
	encarregadoAlunoParamSchema,
} from "../dto/metadata.dto";
import { desassociarAlunoEncarregadoUseCase } from "../useCases/desassociar-aluno-encarregado.useCase";

export const DesassociarAlunoEncarregadoController = async (
	request: FastifyRequest<{ Params: EncarregadoAlunoParamDTO }>,
	reply: FastifyReply,
) => {
	const parsed = encarregadoAlunoParamSchema.safeParse(request.params);

	if (!parsed.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de rota inválidos.",
			issues: parsed.error.issues,
		});
	}

	const result = await desassociarAlunoEncarregadoUseCase.execute(
		parsed.data.id,
		parsed.data.alunoId,
	);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Associação entre encarregado e aluno removida com sucesso.",
		data: result.value,
	});
};
