import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { baseClasseParamSchema } from "./dto/metadate.dto";
import { createClasseSchema } from "./dto/create-classe.dto";
import { updateClasseSchema } from "./dto/update-classe.dto";
import { FindAllClasseController } from "./controllers/find-all-classe.controller";
import { FindOneClasseController } from "./controllers/find-one-classe.controller";
import { CreateClasseController } from "./controllers/create-classe.controller";
import { UpdateClasseController } from "./controllers/update-classe.controller";
import { DeleteClasseController } from "./controllers/delete-classe.controller";
import { RestoreClasseController } from "./controllers/restore-classe.controller";
import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";

export const ClasseRoute: FastifyPluginAsyncZod = async (server) => {
    server.get(
		"/",
		{
			schema: {
				tags: ["Classe"],
				summary: "Listar classes",
				description:
					"Retorna os classes com suporte a paginação.",
				security: [{ bearerAuth: [] }],
                querystring: paginationParamsSchema,
			},
			preHandler: ensureAuthenticated,
		},
		FindAllClasseController,
	);

     server.get(
		"/:id",
		{
			schema: {
				tags: ["Classe"],
				summary: "Obter classe por id",
				description:
					"Busca os detalhes do classe.",
				
				security: [{ bearerAuth: [] }],
				params: baseClasseParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		FindOneClasseController,
	);

    server.post(
		"/",
		{
			schema: {
				tags: ["Classe"],
				summary: "Criar classe",
				description:
					"Cria um novo classe.",
				security: [{ bearerAuth: [] }],
				body: createClasseSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		CreateClasseController,
	);

    server.put(
		"/:id",
		{
			schema: {
				tags: ["Classe"],
				summary: "Actualizar classe",
				description:
					"Actualizar um classe.",
				security: [{ bearerAuth: [] }],
				params: baseClasseParamSchema,
                body: updateClasseSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		UpdateClasseController,
	);

     server.delete(
		"/:id",
		{
			schema: {
				tags: ["Classe"],
				summary: "Apagar classe",
				description:
					"Apagar um classe.",
				security: [{ bearerAuth: [] }],
				params: baseClasseParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		DeleteClasseController,
	);

    server.post(
		"/:id/restore",
		{
			schema: {
				tags: ["Classe"],
				summary: "Reativar classe",
				description:
					"Reativar um classe.",
				security: [{ bearerAuth: [] }],
				params: baseClasseParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		RestoreClasseController,
	);
}