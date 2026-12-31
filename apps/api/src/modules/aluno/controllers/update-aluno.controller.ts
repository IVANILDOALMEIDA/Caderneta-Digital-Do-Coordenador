import { FastifyReply, FastifyRequest } from "fastify";
import { updateAlunoUseCase } from "../useCases/update-aluno.useCase";
import { type BaseAlunoParam, baseAlunoParamSchema } from "../dto/metadate.dto";
import {
	type UpdateAlunoDTO,
	updateAlunoSchema,
} from "../dto/update-aluno.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const UpdateAlunoController = async (
	request: FastifyRequest<{ Params: BaseAlunoParam; Body: UpdateAlunoDTO }>,
	reply: FastifyReply,
) => {
	const parsedParams = baseAlunoParamSchema.safeParse(request.params);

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

	const parsedBody = updateAlunoSchema.safeParse(request.body);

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
		const result = await updateAlunoUseCase.execute(
			parsedParams.data.id,
			parsedBody.data,
		);

		return reply.send({
			message: "Aluno actualizado com sucesso.",
			data: result,
		});
	} catch (error) {
		if (error instanceof AppError) {
			return reply
				.status(error.statusCode)
				.send({ message: error.message });
		}
		throw error;
	}
};
