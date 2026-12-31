import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { Perfil } from "@/shared/infra/database";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { can } from "@/shared/infra/http/middlewares/can.middleware";
import { createEncarregadoSchema } from "./dto/create-encarregado.dto";
import {
	baseEncarregadoParamSchema,
	encarregadoAlunoParamSchema,
	listEncarregadoParamsSchema,
} from "./dto/metadata.dto";
import { updateEncarregadoSchema } from "./dto/update-encarregado.dto";
import { UpdateParentescoEncarregadoController } from "./controllers/update-parentesco-encarregado.controller";
import { AssociarAlunoEncarregadoController } from "./controllers/associar-aluno-encarregado.controller";
import { CreateEncarregadoController } from "./controllers/create-encarregado.controller";
import { DesactivarEncarregadoController } from "./controllers/desactivar-encarregado.controller";
import { DesassociarAlunoEncarregadoController } from "./controllers/desassociar-aluno-encarregado.controller";
import { FindAllEncarregadoController } from "./controllers/find-all-encarregado.controller";
import { FindOneEncarregadoController } from "./controllers/find-one-encarregado.controller";
import { UpdateEncarregadoController } from "./controllers/update-encarregado.controller";
import { associarAlunoSchema } from "./dto/associar-aluno-encarregado.dto";
import { updateParentescoEncarregadoSchema } from "./dto/update-parentesco-encarregado.dto";

const READ_ROLES = [
	Perfil.ADMINISTRADOR,
	Perfil.COORDENADOR,
	Perfil.DIRECCAO,
] as const;

const WRITE_ROLES = [Perfil.ADMINISTRADOR, Perfil.COORDENADOR] as const;

export const EncarregadoRoute: FastifyPluginAsyncZod = async (server) => {
	server.get(
		"/",
		{
			schema: {
				tags: ["Encarregado"],
				summary: "Listar encarregados de educação",
				description:
					"Retorna os encarregados de educação com suporte a paginação, pesquisa e filtro por estado.",
				security: [{ bearerAuth: [] }],
				querystring: listEncarregadoParamsSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindAllEncarregadoController,
	);

	server.get(
		"/:id",
		{
			schema: {
				tags: ["Encarregado"],
				summary: "Obter encarregado por id",
				description:
					"Busca os detalhes do encarregado de educação e os alunos associados.",
				security: [{ bearerAuth: [] }],
				params: baseEncarregadoParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		FindOneEncarregadoController,
	);

	server.post(
		"/",
		{
			schema: {
				tags: ["Encarregado"],
				summary: "Registar encarregado de educação",
				description: "Cria um novo encarregado de educação.",
				security: [{ bearerAuth: [] }],
				body: createEncarregadoSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		CreateEncarregadoController,
	);

	server.put(
		"/:id",
		{
			schema: {
				tags: ["Encarregado"],
				summary: "Actualizar encarregado de educação",
				description:
					"Actualiza os dados de um encarregado de educação.",
				security: [{ bearerAuth: [] }],
				params: baseEncarregadoParamSchema,
				body: updateEncarregadoSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		UpdateEncarregadoController,
	);

	server.patch(
		"/:id/desactivar",
		{
			schema: {
				tags: ["Encarregado"],
				summary: "Desactivar encarregado de educação",
				description: "Marca o encarregado de educação como inactivo.",
				security: [{ bearerAuth: [] }],
				params: baseEncarregadoParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		DesactivarEncarregadoController,
	);

	server.post(
		"/:id/alunos",
		{
			schema: {
				tags: ["Encarregado"],
				summary: "Associar aluno ao encarregado",
				description:
					"Associa um aluno existente a um encarregado de educação com indicação do parentesco.",
				security: [{ bearerAuth: [] }],
				params: baseEncarregadoParamSchema,
				body: associarAlunoSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		AssociarAlunoEncarregadoController,
	);

	server.patch(
		"/:id/alunos/:alunoId",
		{
			schema: {
				tags: ["Encarregado"],
				summary: "Actualizar parentesco",
				description:
					"Actualiza o grau de parentesco entre o encarregado e o aluno.",
				security: [{ bearerAuth: [] }],
				params: encarregadoAlunoParamSchema,
				body: updateParentescoEncarregadoSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		UpdateParentescoEncarregadoController,
	);

	server.delete(
		"/:id/alunos/:alunoId",
		{
			schema: {
				tags: ["Encarregado"],
				summary: "Desassociar aluno do encarregado",
				description:
					"Remove a associação entre o encarregado de educação e o aluno.",
				security: [{ bearerAuth: [] }],
				params: encarregadoAlunoParamSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		DesassociarAlunoEncarregadoController,
	);
};
