import type { FastifyReply, FastifyRequest } from "fastify";
import { db, type Perfil } from "@/shared/infra/database";

export const can = (...allowedProfiles: Perfil[]) => {
	return async (request: FastifyRequest, reply: FastifyReply) => {
		const user = request.user;

		if (!user?.sub || !user.perfil) {
			return reply.code(401).type("application/problem+json").send({
				type: "about:blank",
				title: "Unauthorized",
				status: 401,
				code: "TOKEN_INVALID",
				message: "Token de autenticação inválido ou incompleto.",
			});
		}

		const userId = Number(user.sub);
		if (!Number.isInteger(userId) || userId <= 0) {
			return reply.code(401).type("application/problem+json").send({
				type: "about:blank",
				title: "Unauthorized",
				status: 401,
				code: "TOKEN_INVALID",
				message: "Identificador de utilizador inválido no token.",
			});
		}

		const dbUser = await db.utilizador.findUnique({
			where: { id: userId },
			select: {
				activo: true,
				perfil: true,
			},
		});

		if (!dbUser || !dbUser.activo) {
			return reply.code(401).type("application/problem+json").send({
				type: "about:blank",
				title: "Unauthorized",
				status: 401,
				code: "TOKEN_INVALID",
				message: "Conta inativa ou inexistente. Faça login novamente.",
			});
		}

		// Se o perfil mudou no banco após a emissão do token, invalida a sessão atual
		if (dbUser.perfil !== user.perfil) {
			return reply.code(401).type("application/problem+json").send({
				type: "about:blank",
				title: "Unauthorized",
				status: 401,
				code: "TOKEN_INVALID",
				message:
					"O perfil da conta foi alterado. Faça login novamente.",
			});
		}

		if (
			allowedProfiles.length > 0 &&
			!allowedProfiles.includes(dbUser.perfil)
		) {
			return reply.code(403).type("application/problem+json").send({
				type: "about:blank",
				title: "Forbidden",
				status: 403,
				code: "FORBIDDEN",
				message: "Você não possui permissão para executar esta ação.",
			});
		}
	};
};
