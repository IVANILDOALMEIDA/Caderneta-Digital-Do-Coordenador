import { FastifyReply, FastifyRequest } from "fastify";
import { env } from "@/shared/infra/config/env.config";
import { SignInDTO, signInSchema } from "../dto/sign-in.dto";
import { signInUseCase } from "../useCases/sign-in.useCase";

const ACCESS_TOKEN_EXPIRES_IN = "10m";
const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 10 * 60;

export const SignInController = async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = signInSchema.safeParse(request.body);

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

	const result = await signInUseCase.execute(parsed.data)

    if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	const { sessionId, user, refreshToken } = result.value;

	const accessToken = request.server.jwt.sign(
		{
			sub: user.id,
			iss: env.API_URL,
			aud: "caderneta-api",
			sid: sessionId,
			pv: user.permissionVersion,
		},
		{
			iss: env.API_URL,
			aud: "caderneta-api",
			expiresIn: ACCESS_TOKEN_EXPIRES_IN,
		},
	);

	return reply.send({
		message: "Login realizado com sucesso.",
		data: {
			accessToken,
			refreshToken,
			user,
			expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS, // 10 min
		},
	});
}