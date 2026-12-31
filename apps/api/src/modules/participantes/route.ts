import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { Perfil } from "@/shared/infra/database";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { can } from "@/shared/infra/http/middlewares/can.middleware";
import {
	baseParticipanteParamSchema,
	listParticipantesQuerySchema,
	participanteByIdParamsSchema,
} from "./dto/metadata.dto";
import { FindAllParticipanteController } from "./controllers/find-all-participante.controller";
import { FindOneParticipanteController } from "./controllers/find-one-participante.controller";
import { CreateParticipanteController } from "./controllers/create-participante.controller";
import { UpdateParticipanteController } from "./controllers/update-participante.controller";
import { DeleteParticipanteController } from "./controllers/delete-participante.controller";
import { createParticipanteSchema } from "./dto/create-participante.dto";
import { updateParticipanteSchema } from "./dto/update-participante.dto";

const READ_ROLES = [
	Perfil.ADMINISTRADOR,
	Perfil.COORDENADOR,
	Perfil.DIRECCAO,
] as const;
const WRITE_ROLES = [Perfil.ADMINISTRADOR, Perfil.COORDENADOR] as const;

export const ParticipanteRoute: FastifyPluginAsyncZod = async (server) => {
	server.get(
		"/",
		{
			schema: {
				tags: ["Participante"],
				summary: "Listar participantes",
				description:
					"Retorna os participantes com suporte a paginação.",
				security: [{ bearerAuth: [] }],
				params: baseParticipanteParamSchema,
				querystring: listParticipantesQuerySchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindAllParticipanteController,
	);

	server.get(
		"/:id",
		{
			schema: {
				tags: ["Participante"],
				summary: "Obter participante por id",
				description: "Busca os detalhes do participante.",
				security: [{ bearerAuth: [] }],
				params: participanteByIdParamsSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindOneParticipanteController,
	);

	server.post(
		"/",
		{
			schema: {
				tags: ["Participante"],
				summary: "Criar participante",
				description: "Cria um novo participante.",
				security: [{ bearerAuth: [] }],
				params: baseParticipanteParamSchema,
				body: createParticipanteSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		CreateParticipanteController,
	);

	server.patch(
		"/:id",
		{
			schema: {
				tags: ["Participante"],
				summary: "Actualizar participante",
				description: "Actualizar um participante.",
				security: [{ bearerAuth: [] }],
				params: participanteByIdParamsSchema,
				body: updateParticipanteSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		UpdateParticipanteController,
	);

	server.delete(
		"/:id",
		{
			schema: {
				tags: ["Participante"],
				summary: "Apagar participante",
				description: "Apagar um participante.",
				security: [{ bearerAuth: [] }],
				params: participanteByIdParamsSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		DeleteParticipanteController,
	);
};
