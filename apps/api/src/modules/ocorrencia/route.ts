import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { Perfil } from "@/shared/infra/database";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { can } from "@/shared/infra/http/middlewares/can.middleware";
import { CreateOcorrenciaController } from "./controllers/create-ocorrencia.controller";
import { ListOcorrenciasController } from "./controllers/list-ocorrencias.controller";
import { GetOcorrenciaController } from "./controllers/get-ocorrencia.controller";
import { UpdateOcorrenciaController } from "./controllers/update-ocorrencia.controller";
import { CancelOcorrenciaController } from "./controllers/cancel-ocorrencia.controller";
import { RestoreOcorrenciaController } from "./controllers/restore-ocorrencia.controller";
import { AddAlunosOcorrenciaController } from "./controllers/add-alunos-ocorrencia.controller";
import { createOcorrenciaSchema } from "./dto/create-ocorrencia.dto";
import { listOcorrenciasSchema } from "./dto/list-ocorrencias.dto";
import { getOcorrenciaParamsSchema } from "./dto/get-ocorrencia.dto";
import {
	updateOcorrenciaParamsSchema,
	updateOcorrenciaSchema,
} from "./dto/update-ocorrencia.dto";
import {
	cancelOcorrenciaParamsSchema,
	cancelOcorrenciaSchema,
} from "./dto/cancel-ocorrencia.dto";
import { restoreOcorrenciaParamsSchema } from "./dto/restore-ocorrencia.dto";
import {
	addAlunosOcorrenciaParamsSchema,
	addAlunosOcorrenciaSchema,
} from "./dto/add-alunos-ocorrencia.dto";

const READ_ROLES = [
	Perfil.ADMINISTRADOR,
	Perfil.COORDENADOR,
	Perfil.DIRECCAO,
] as const;
const WRITE_ROLES = [Perfil.ADMINISTRADOR, Perfil.COORDENADOR] as const;

export const OcorrenciaRoute: FastifyPluginAsyncZod = async (server) => {
	server.post(
		"/",
		{
			schema: {
				tags: ["Ocorrência"],
				summary: "Registar ocorrência",
				description:
					"Regista uma nova ocorrência com os alunos envolvidos (mínimo 1) e, opcionalmente, os participantes (testemunhas e intervenientes).",
				security: [{ bearerAuth: [] }],
				body: createOcorrenciaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		CreateOcorrenciaController,
	);

	server.get(
		"/",
		{
			schema: {
				tags: ["Ocorrência"],
				summary: "Listar ocorrências",
				description:
					"Retorna as ocorrências com paginação, alunos e participantes. Pesquisa (search) e filtros por data, turno, turma, aluno, categoria, gravidade, estado da medida e anulação.",
				security: [{ bearerAuth: [] }],
				querystring: listOcorrenciasSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		ListOcorrenciasController,
	);

	server.get(
		"/:id",
		{
			schema: {
				tags: ["Ocorrência"],
				summary: "Obter ocorrência por id",
				description:
					"Busca os dados completos da ocorrência: alunos (com observações), participantes e medidas.",
				security: [{ bearerAuth: [] }],
				params: getOcorrenciaParamsSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		GetOcorrenciaController,
	);

	server.put(
		"/:id",
		{
			schema: {
				tags: ["Ocorrência"],
				summary: "Actualizar ocorrência",
				description:
					"Actualiza os dados de uma ocorrência (não altera alunos nem participantes). Basta indicar os campos a alterar. Não é possível editar uma ocorrência anulada.",
				security: [{ bearerAuth: [] }],
				params: updateOcorrenciaParamsSchema,
				body: updateOcorrenciaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		UpdateOcorrenciaController,
	);

	server.patch(
		"/:id/anular",
		{
			schema: {
				tags: ["Ocorrência"],
				summary: "Anular ocorrência",
				description:
					"Anula uma ocorrência indicando o motivo. O registo e o seu histórico são preservados.",
				security: [{ bearerAuth: [] }],
				params: cancelOcorrenciaParamsSchema,
				body: cancelOcorrenciaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		CancelOcorrenciaController,
	);

	server.patch(
		"/:id/restaurar",
		{
			schema: {
				tags: ["Ocorrência"],
				summary: "Restaurar ocorrência",
				description:
					"Restaura uma ocorrência anulada. O motivo e a data da anulação continuam registados.",
				security: [{ bearerAuth: [] }],
				params: restoreOcorrenciaParamsSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		RestoreOcorrenciaController,
	);

	server.post(
		"/:id/alunos",
		{
			schema: {
				tags: ["Ocorrência"],
				summary: "Associar alunos à ocorrência",
				description:
					"Associa alunos adicionais a uma ocorrência existente, sem remover os já associados. Não é possível numa ocorrência anulada.",
				security: [{ bearerAuth: [] }],
				params: addAlunosOcorrenciaParamsSchema,
				body: addAlunosOcorrenciaSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		AddAlunosOcorrenciaController,
	);
};
