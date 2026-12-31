import { FastifyReply, FastifyRequest } from "fastify";
import { associarAlunoEncarregadoUseCase } from "../useCases/associar-aluno-encarregado.useCase";
import {
	type AssociarAlunoDTO,
	associarAlunoSchema,
} from "../dto/associar-aluno-encarregado.dto";
import {
	BaseEncarregadoParamDTO,
	baseEncarregadoParamSchema,
} from "../dto/metadata.dto";

export const AssociarAlunoEncarregadoController = async (
	request: FastifyRequest<{
		Params: BaseEncarregadoParamDTO;
		Body: AssociarAlunoDTO;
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

	const parsed = associarAlunoSchema.safeParse(request.body);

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
	const result = await associarAlunoEncarregadoUseCase.execute(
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
		message: "Aluno associado ao encarregado com sucesso.",
		data: result.value,
	});
};
