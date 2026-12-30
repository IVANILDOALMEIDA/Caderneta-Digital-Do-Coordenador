import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { Perfil } from "@/shared/infra/database";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { can } from "@/shared/infra/http/middlewares/can.middleware";
import { baseMedidaParamSchema, medidaParamSchema } from "./dto/metadate.dto";
import { createMedidaSchema } from "./dto/create-medida.dto";
import { updateMedidaSchema } from "./dto/update-medida.dto";
import { FindAllMedidaController } from "./controllers/find-all-medida.controller";
import { FindOneMedidaController } from "./controllers/find-one-medida.controller";
import { CreateMedidaController } from "./controllers/create-medida.controller";
import { UpdateMedidaController } from "./controllers/update-medida.controller";
import { DeleteMedidaController } from "./controllers/delete-medida.controller";
import { ChangeEstadoMedidaController } from "./controllers/change-estado-medida.controller";
import { changeEstadoMedidaSchema } from "./dto/change-medida.dto";

const READ_ROLES = [
	Perfil.ADMINISTRADOR,
	Perfil.COORDENADOR,
	Perfil.DIRECCAO,
] as const;
const WRITE_ROLES = [Perfil.ADMINISTRADOR] as const;

export const MedidaRoute: FastifyPluginAsyncZod = async (server) => {
	server.get(
		"/",
		{
			schema: {
				tags: ["Medida"],
				summary: "Listar medidas",
				description: "Retorna os medidas com suporte a paginação.",
				security: [{ bearerAuth: [] }],
				querystring: medidaParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindAllMedidaController,
	);

	server.get(
		"/:id",
		{
			schema: {
				tags: ["Medida"],
				summary: "Obter medida por id",
				description: "Busca os detalhes do medida.",
				security: [{ bearerAuth: [] }],
				params: baseMedidaParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindOneMedidaController,
	);

	server.post(
		"/",
		{
			schema: {
				tags: ["Medida"],
				summary: "Criar medida",
				description: "Cria um novo medida.",
				security: [{ bearerAuth: [] }],
				body: createMedidaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		CreateMedidaController,
	);

	server.put(
		"/:id",
		{
			schema: {
				tags: ["Medida"],
				summary: "Actualizar medida",
				description: "Actualizar um medida.",
				security: [{ bearerAuth: [] }],
				params: baseMedidaParamSchema,
				body: updateMedidaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		UpdateMedidaController,
	);

	server.delete(
		"/:id",
		{
			schema: {
				tags: ["Medida"],
				summary: "Apagar medida",
				description: "Apagar um medida.",
				security: [{ bearerAuth: [] }],
				params: baseMedidaParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		DeleteMedidaController,
	);

	server.patch(
		"/:id/estado",
		{
			schema: {
				tags: ["Medida"],
				summary: "Alterar estado da medida",
				description: "Alterar estado de uma medida.",
				security: [{ bearerAuth: [] }],
				params: baseMedidaParamSchema,
				body: changeEstadoMedidaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		ChangeEstadoMedidaController,
	);
};
