import { FastifyReply, FastifyRequest } from "fastify";
import { addAlunosOcorrenciaUseCase } from "../useCases/add-alunos-ocorrencia.useCase";
import {
	type AddAlunosOcorrenciaDTO,
	type AddAlunosOcorrenciaParamsDTO,
	addAlunosOcorrenciaParamsSchema,
	addAlunosOcorrenciaSchema,
} from "../dto/add-alunos-ocorrencia.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const AddAlunosOcorrenciaController = async (
	request: FastifyRequest<{
		Params: AddAlunosOcorrenciaParamsDTO;
		Body: AddAlunosOcorrenciaDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = addAlunosOcorrenciaParamsSchema.safeParse(
		request.params,
	);

	if (!parsedParams.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsedParams.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}

	const parsedBody = addAlunosOcorrenciaSchema.safeParse(request.body);

	if (!parsedBody.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsedBody.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}

	try {
		const result = await addAlunosOcorrenciaUseCase.execute(
			parsedParams.data.id,
			parsedBody.data,
		);

		return reply.send({
			message: "Alunos associados à ocorrência com sucesso.",
			data: result,
		});
	} catch (error) {
		if (error instanceof AppError) {
			return reply
				.status(error.statusCode)
				.type("application/problem+json")
				.send({ message: error.message });
		}
		throw error;
	}
};
