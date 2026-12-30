import type { FastifyReply, FastifyRequest } from "fastify";
import type { JWTPayload } from "@/shared/kernel/types/fastify-jwt";
import { type SignInDTO, signInSchema } from "../dto/sign-in.dto";
import { signInUseCase } from "../useCases/sign-in.useCase";

const ACCESS_TOKEN_EXPIRES_IN = "10m";
const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 10 * 60;
const JWT_ISSUER = "caderneta-api";
const JWT_AUDIENCE = "caderneta-api";

export const SignInController = async (
	request: FastifyRequest<{ Body: SignInDTO }>,
	reply: FastifyReply,
) => {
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

	const result = await signInUseCase.execute(parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	const { sessionId, user, refreshToken } = result.value;

	const payload: JWTPayload = {
		sub: String(user.id),
		sid: String(sessionId),
		perfil: user.perfil,
		name: user.nome,
		username: user.identificador,
		iss: "caderneta-api",
		aud: "caderneta-client",
	};

	const accessToken = request.server.jwt.sign(payload, {
		iss: JWT_ISSUER,
		aud: JWT_AUDIENCE,
		expiresIn: ACCESS_TOKEN_EXPIRES_IN,
	});

	return reply.send({
		message: "Login realizado com sucesso.",
		data: {
			accessToken,
			refreshToken,
			user,
			expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
		},
	});
};
