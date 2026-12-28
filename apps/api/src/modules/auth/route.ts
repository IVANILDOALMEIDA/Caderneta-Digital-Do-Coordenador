import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { SignInController } from "./controllers/sign-in.controller"
import { SignOutController } from "./controllers/sign-out.controller"
import { MeController } from "./controllers/me.controller"
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { signInSchema } from "./dto/sign-in.dto";

export const AuthRoute: FastifyPluginAsyncZod = async (server) => {
    server.post(
		"/sign-in",
		{
			schema: {
				tags: ["Auth"],
				summary: "Fazer login",
				description:
					"Autentica um utilizador e retorna um access token JWT.",
				body: signInSchema,	
			},
		},
		SignInController,
	);

    server.post(
		"/sign-out",
		{
			schema: {
				tags: ["Auth"],
				summary: "Fazer logout",
				description: "Encerra a sessão atual. Requer autenticação.",
				security: [{ bearerAuth: [] }],
			},
			preHandler: ensureAuthenticated,
		},
		SignOutController,
	);

    server.get(
		"/me",
		{
			schema: {
				tags: ["Auth"],
				summary: "Obter perfil do utilizador autenticado",
				security: [{ bearerAuth: [] }],
			},
			preHandler: ensureAuthenticated,
		},
		MeController,
	);
}