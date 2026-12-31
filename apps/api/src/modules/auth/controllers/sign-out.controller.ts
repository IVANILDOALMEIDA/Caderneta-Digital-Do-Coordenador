import { FastifyReply, FastifyRequest } from "fastify";
import { signOutUseCase } from "../useCases/sign-out.useCase";

export const SignOutController = async (
	request: FastifyRequest,
	reply: FastifyReply,
) => {
	const rawSessionId = request.user?.sid;
	const sessionId = Number(rawSessionId);

	if (!rawSessionId || !Number.isInteger(sessionId) || sessionId <= 0) {
		return reply.status(400).send({
			message: "Erro de validação nos dados da requisição",
			issues: "O campo 'sessionId' é obrigatório.",
		});
	}

	const result = await signOutUseCase.execute(sessionId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.send({ message: result.value.message });
	}

	return reply.status(204).send();
};
