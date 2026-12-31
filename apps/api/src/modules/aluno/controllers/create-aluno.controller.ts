import { FastifyReply, FastifyRequest } from "fastify";
import { createAlunoUseCase } from "../useCases/create-aluno.useCase";
import {
	type CreateAlunoDTO,
	createAlunoSchema,
} from "../dto/create-aluno.dto";
import { AppError } from "@/shared/kernel/errors/defaults";

export const CreateAlunoController = async (
	request: FastifyRequest<{ Body: CreateAlunoDTO }>,
	reply: FastifyReply,
) => {
	const parsed = createAlunoSchema.safeParse(request.body);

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

	try {
		const result = await createAlunoUseCase.execute(parsed.data);

		return reply.send({
			message: "Aluno registado com sucesso.",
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
