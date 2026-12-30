import { FastifyReply, FastifyRequest } from "fastify";
import { meUseCase } from "../useCases/me.useCase";

export const MeController = async (
	request: FastifyRequest,
	reply: FastifyReply,
) => {
	const userId = request.user.sub;

	if (!userId) {
		return reply.code(401).send({ message: "Token inválido ou ausente." });
	}

	const result = await meUseCase.execute(+userId);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Perfil do utilizador autenticado obtido com sucesso.",
		data: result.value,
	});
};
