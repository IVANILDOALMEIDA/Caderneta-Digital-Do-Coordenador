import { FastifyReply, FastifyRequest } from "fastify";
import { signOutUseCase } from "../useCases/sign-out.useCase"

export const SignOutController = async (request: FastifyRequest, reply: FastifyReply) => {
    const fieldParams = request.user;
	const requireFields = ["sid"] as const;
	const missingField = requireFields.find((field) => !fieldParams[field]);

	if (missingField) {
		return reply.status(400).send({
			message: "Erro de validação nos dados da requisição",
			issues: `O campo '${missingField}' é obrigatório.`,
		});
	}

	const sessionId = fieldParams.sid;

	const result = await signOutUseCase.execute(sessionId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.send({ message: result.value.message });
	}

	reply.code(204).send({ message: "Logout realizado com sucesso." });
}