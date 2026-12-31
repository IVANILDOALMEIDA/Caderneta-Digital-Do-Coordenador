import { SignInRepository } from "@/modules/auth/repositories/sign-in.repository";
import "@fastify/jwt";
import type { FastifyReply, FastifyRequest } from "fastify";

export async function ensureAuthenticated(
	request: FastifyRequest,
	reply: FastifyReply,
) {
	try {
		await request.jwtVerify();

		const sessionId = Number(request.user?.sid);
		if (!Number.isInteger(sessionId) || sessionId <= 0) {
			return reply.code(401).send({
				message: "Sessão inválida ou revogada.",
			});
		}

		const signInRepository = new SignInRepository();
		const session = await signInRepository.findSessionById(sessionId);

		if (!session || session.revogadaEm !== null) {
			return reply.code(401).send({
				message: "Sessão inválida ou revogada.",
			});
		}

		if (session.expiraEm <= new Date()) {
			return reply.code(401).send({
				message: "Sessão expirada.",
			});
		}
	} catch (error) {
		request.log.debug({ err: error }, "Falha na autenticação JWT");
		return reply
			.status(401)
			.send({ message: "Token inválido ou expirado" });
	}
}
