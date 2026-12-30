import { FastifyReply, FastifyRequest } from "fastify";
import { createParticipanteUseCase } from "../useCases/create-participante.useCase";
import {
	type CreateParticipanteDTO,
	createParticipanteSchema,
} from "../dto/create-participante.dto";
import {
	BaseParticipanteParamDTO,
	baseParticipanteParamSchema,
} from "../dto/metadate.dto";

export const CreateParticipanteController = async (
	request: FastifyRequest<{
		Params: BaseParticipanteParamDTO;
		Body: CreateParticipanteDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseParticipanteParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = createParticipanteSchema.safeParse(request.body);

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

	const result = await createParticipanteUseCase.execute({
		ocorrenciaId: +parsedParams.data.ocorrenciaId,
		nome: parsed.data.nome,
		tipo: parsed.data.tipo,
		alunoId: parsed.data.alunoId,
		funcao: parsed.data.funcao,
		nota: parsed.data.nota,
	});

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Participante criado com sucesso.",
		data: result.value,
	});
};
