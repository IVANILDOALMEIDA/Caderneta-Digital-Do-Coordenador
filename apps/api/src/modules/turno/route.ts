import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { Perfil } from "@/shared/infra/database";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { can } from "@/shared/infra/http/middlewares/can.middleware";
import { baseTurnoParamSchema } from "./dto/metadata.dto";
import { FindAllTurnoController } from "./controllers/find-all-turno.controller";
import { FindOneTurnoController } from "./controllers/find-one-turno.controller";
import { CreateTurnoController } from "./controllers/create-turno.controller";
import { UpdateTurnoController } from "./controllers/update-turno.controller";
import { DeleteTurnoController } from "./controllers/delete-turno.controller";
import { RestoreTurnoController } from "./controllers/restore-turno.controller";
import { createTurnoSchema } from "./dto/create-turno.dto";
import { updateTurnoSchema } from "./dto/update-turno.dto";
import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";

const READ_ROLES = [
	Perfil.ADMINISTRADOR,
	Perfil.COORDENADOR,
	Perfil.DIRECCAO,
] as const;
const WRITE_ROLES = [Perfil.ADMINISTRADOR] as const;

export const TurnoRoute: FastifyPluginAsyncZod = async (server) => {
	server.get(
		"/",
		{
			schema: {
				tags: ["Turno"],
				summary: "Listar turnos",
				description: "Retorna os turnos com suporte a paginação.",
				security: [{ bearerAuth: [] }],
				querystring: paginationParamsSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindAllTurnoController,
	);

	server.get(
		"/:id",
		{
			schema: {
				tags: ["Turno"],
				summary: "Obter turno por id",
				description: "Busca os detalhes do turno.",
				security: [{ bearerAuth: [] }],
				params: baseTurnoParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindOneTurnoController,
	);

	server.post(
		"/",
		{
			schema: {
				tags: ["Turno"],
				summary: "Criar turno",
				description: "Cria um novo turno.",
				security: [{ bearerAuth: [] }],
				body: createTurnoSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		CreateTurnoController,
	);

	server.put(
		"/:id",
		{
			schema: {
				tags: ["Turno"],
				summary: "Actualizar turno",
				description: "Actualizar um turno.",
				security: [{ bearerAuth: [] }],
				params: baseTurnoParamSchema,
				body: updateTurnoSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		UpdateTurnoController,
	);

	server.delete(
		"/:id",
		{
			schema: {
				tags: ["Turno"],
				summary: "Apagar turno",
				description: "Apagar um turno.",
				security: [{ bearerAuth: [] }],
				params: baseTurnoParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		DeleteTurnoController,
	);

	server.post(
		"/:id/restore",
		{
			schema: {
				tags: ["Turno"],
				summary: "Reativar turno",
				description: "Reativar um turno.",
				security: [{ bearerAuth: [] }],
				params: baseTurnoParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		RestoreTurnoController,
	);
};
