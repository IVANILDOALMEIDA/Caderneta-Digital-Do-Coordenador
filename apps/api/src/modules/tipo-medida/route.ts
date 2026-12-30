import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { Perfil } from "@/shared/infra/database";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { can } from "@/shared/infra/http/middlewares/can.middleware";
import { baseTipoMedidaParamSchema } from "./dto/metadate.dto";
import { FindAllTipoMedidaController } from "./controllers/find-all-tipo-medida.controller";
import { FindOneTipoMedidaController } from "./controllers/find-one-tipo-medida.controller";
import { CreateTipoMedidaController } from "./controllers/create-tipo-medida.controller";
import { UpdateTipoMedidaController } from "./controllers/update-tipo-medida.controller";
import { DeleteTipoMedidaController } from "./controllers/delete-tipo-medida.controller";
import { RestoreTipoMedidaController } from "./controllers/restore-tipo-medida.controller";
import { createTipoMedidaSchema } from "./dto/create-tipo-medida.dto";
import { updateTipoMedidaSchema } from "./dto/update-tipo-medida.dto";
import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";

const READ_ROLES = [
	Perfil.ADMINISTRADOR,
	Perfil.COORDENADOR,
	Perfil.DIRECCAO,
] as const;
const WRITE_ROLES = [Perfil.ADMINISTRADOR, Perfil.COORDENADOR] as const;

export const TipoMedidaRoute: FastifyPluginAsyncZod = async (server) => {
	server.get(
		"/",
		{
			schema: {
				tags: ["TipoMedida"],
				summary: "Listar tipo de medidas",
				description:
					"Retorna os tipo de medidas com suporte a paginação.",
				security: [{ bearerAuth: [] }],
				querystring: paginationParamsSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindAllTipoMedidaController,
	);

	server.get(
		"/:id",
		{
			schema: {
				tags: ["TipoMedida"],
				summary: "Obter tipo de medida por id",
				description: "Busca os detalhes do tipo de medida.",
				security: [{ bearerAuth: [] }],
				params: baseTipoMedidaParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindOneTipoMedidaController,
	);

	server.post(
		"/",
		{
			schema: {
				tags: ["TipoMedida"],
				summary: "Criar tipo de medida",
				description: "Cria um novo tipo de medida.",
				security: [{ bearerAuth: [] }],
				body: createTipoMedidaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		CreateTipoMedidaController,
	);

	server.put(
		"/:id",
		{
			schema: {
				tags: ["TipoMedida"],
				summary: "Actualizar tipo de medida",
				description: "Actualizar um tipo de medida.",
				security: [{ bearerAuth: [] }],
				params: baseTipoMedidaParamSchema,
				body: updateTipoMedidaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		UpdateTipoMedidaController,
	);

	server.delete(
		"/:id",
		{
			schema: {
				tags: ["TipoMedida"],
				summary: "Apagar tipo de medida",
				description: "Apagar um tipo de medida.",
				security: [{ bearerAuth: [] }],
				params: baseTipoMedidaParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		DeleteTipoMedidaController,
	);

	server.post(
		"/:id/restore",
		{
			schema: {
				tags: ["TipoMedida"],
				summary: "Reativar tipo de medida",
				description: "Reativar um tipo de medida.",
				security: [{ bearerAuth: [] }],
				params: baseTipoMedidaParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		RestoreTipoMedidaController,
	);
};
