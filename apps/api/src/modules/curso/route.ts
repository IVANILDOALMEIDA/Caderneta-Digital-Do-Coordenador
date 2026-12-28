import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { FindAllCursoController } from "./controllers/find-all-curso.controller";
import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";
import { baseCursoParamSchema } from "./dto/metadate.dto";
import { FindOneCursoController } from "./controllers/find-one-curso.controller";
import { createCursoSchema } from "./dto/create-curso.dto";
import { CreateCursoController } from "./controllers/create-curso.controller";
import { updateCursoSchema } from "./dto/update-curso.dto";
import { UpdateCursoController } from "./controllers/update-curso.controller";
import { DeleteCursoController } from "./controllers/delete-curso.controller";
import { RestoreCursoController } from "./controllers/restore-curso.controller";

export const CursoRoute: FastifyPluginAsyncZod = async (server) => {
    server.get(
		"/",
		{
			schema: {
				tags: ["Curso"],
				summary: "Listar cursos",
				description:
					"Retorna os cursos com suporte a paginação.",
				security: [{ bearerAuth: [] }],
                querystring: paginationParamsSchema,
			},
			preHandler: ensureAuthenticated,
		},
		FindAllCursoController,
	);

     server.get(
		"/:id",
		{
			schema: {
				tags: ["Curso"],
				summary: "Obter curso por id",
				description:
					"Busca os detalhes do curso.",
				
				security: [{ bearerAuth: [] }],
				params: baseCursoParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		FindOneCursoController,
	);

    server.post(
		"/",
		{
			schema: {
				tags: ["Curso"],
				summary: "Criar curso",
				description:
					"Cria um novo curso.",
				security: [{ bearerAuth: [] }],
				body: createCursoSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		CreateCursoController,
	);

    server.put(
		"/:id",
		{
			schema: {
				tags: ["Curso"],
				summary: "Actualizar curso",
				description:
					"Actualizar um curso.",
				security: [{ bearerAuth: [] }],
				params: baseCursoParamSchema,
                body: updateCursoSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		UpdateCursoController,
	);

     server.delete(
		"/:id",
		{
			schema: {
				tags: ["Curso"],
				summary: "Apagar curso",
				description:
					"Apagar um curso.",
				security: [{ bearerAuth: [] }],
				params: baseCursoParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		DeleteCursoController,
	);

    server.post(
		"/:id/restore",
		{
			schema: {
				tags: ["Curso"],
				summary: "Reativar curso",
				description:
					"Reativar um curso.",
				security: [{ bearerAuth: [] }],
				params: baseCursoParamSchema,
				
			},
			preHandler: ensureAuthenticated,
		},
		RestoreCursoController,
	);
}