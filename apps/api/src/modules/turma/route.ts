import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { FindAllTurmaController } from "./controllers/find-all-turma.controller";
import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";
import { baseTurmaParamSchema } from "./dto/metadate.dto";
import { FindOneTurmaController } from "./controllers/find-one-turma.controller";
import { CreateTurmaController } from "./controllers/create-turma.controller";
import { createTurmaSchema } from "./dto/create-turma.dto";
import { updateTurmaSchema } from "./dto/update-turma.dto";
import { UpdateTurmaController } from "./controllers/update-turma.controller";
import { DeleteTurmaController } from "./controllers/delete-turma.controller";
import { RestoreTurmaController } from "./controllers/restore-turma.controller";

export const TurmaRoute: FastifyPluginAsyncZod = async (server) => {
    server.get(
		"/",
		{
			schema: {
				tags: ["Turma"],
				summary: "Listar turmas",
				description:
					"Retorna os turmas com suporte a paginação.",
				security: [{ bearerAuth: [] }],
                querystring: paginationParamsSchema,
			},
			preHandler: ensureAuthenticated,
		},
		FindAllTurmaController,
	);

     server.get(
		"/:id",
		{
			schema: {
				tags: ["Turma"],
				summary: "Obter turma por id",
				description:
					"Busca os detalhes do turma.",
				
				security: [{ bearerAuth: [] }],
				params: baseTurmaParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		FindOneTurmaController,
	);

    server.post(
		"/",
		{
			schema: {
				tags: ["Turma"],
				summary: "Criar turma",
				description:
					"Cria um novo turma.",
				security: [{ bearerAuth: [] }],
				body: createTurmaSchema,
			},
			preHandler: ensureAuthenticated,
		},
		CreateTurmaController,
	);

    server.put(
		"/:id",
		{
			schema: {
				tags: ["Turma"],
				summary: "Actualizar turma",
				description:
					"Actualizar um turma.",
				security: [{ bearerAuth: [] }],
				params: baseTurmaParamSchema,
                body: updateTurmaSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		UpdateTurmaController,
	);

     server.delete(
		"/:id",
		{
			schema: {
				tags: ["Turma"],
				summary: "Apagar turma",
				description:
					"Apagar um turma.",
				security: [{ bearerAuth: [] }],
				params: baseTurmaParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		DeleteTurmaController,
	);

    server.post(
		"/:id/restore",
		{
			schema: {
				tags: ["Turma"],
				summary: "Reativar turma",
				description:
					"Reativar um turma.",
				security: [{ bearerAuth: [] }],
				params: baseTurmaParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		RestoreTurmaController,
	);
}