import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { Perfil } from "@/shared/infra/database";
import { ensureAuthenticated } from "@/shared/infra/http/middlewares/ensure-authenticated";
import { can } from "@/shared/infra/http/middlewares/can.middleware";
import { CreateAlunoController } from "./controllers/create-aluno.controller";
import { UpdateAlunoController } from "./controllers/update-aluno.controller";
import { createAlunoSchema } from "./dto/create-aluno.dto";
import { listAlunosSchema } from "./dto/list-alunos.dto";
import { ListAlunosController } from "./controllers/list-alunos.controller";
import { getAlunoParamsSchema } from "./dto/get-aluno.dto";
import { GetAlunoController } from "./controllers/get-aluno.controller";
import { updateAlunoSchema } from "./dto/update-aluno.dto";
import { baseAlunoParamSchema } from "./dto/metadata.dto";
import { listAlunoOcorrenciasParamsSchema, listAlunoOcorrenciasQuerySchema } from "../ocorrencia/dto/list-aluno-ocorrencias.dto";
import { ListAlunoOcorrenciasController } from "../ocorrencia/controllers/list-aluno-ocorrencias.controller";



const READ_ROLES = [
	Perfil.ADMINISTRADOR,
	Perfil.COORDENADOR,
	Perfil.DIRECCAO,
] as const;
const WRITE_ROLES = [Perfil.ADMINISTRADOR, Perfil.COORDENADOR] as const;

export const AlunoRoute: FastifyPluginAsyncZod = async (server) => {
	server.get(
		"/",
		{
			schema: {
				tags: ["Aluno"],
				summary: "Listar alunos",
				description:
					"Retorna os alunos com paginação. Pesquisa por nome ou número de processo (search) e filtro por turma (turmaId).",
				security: [{ bearerAuth: [] }],
				querystring: listAlunosSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		ListAlunosController,
	);

	server.get(
		"/:id",
		{
			schema: {
				tags: ["Aluno"],
				summary: "Obter aluno por id",
				description: "Busca os detalhes (ficha) do aluno.",
				security: [{ bearerAuth: [] }],
				params: getAlunoParamsSchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		GetAlunoController,
	);

	server.post(
		"/",
		{
			schema: {
				tags: ["Aluno"],
				summary: "Registar aluno",
				description: "Regista um novo aluno numa turma.",
				security: [{ bearerAuth: [] }],
				body: createAlunoSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		CreateAlunoController,
	);

	server.put(
		"/:id",
		{
			schema: {
				tags: ["Aluno"],
				summary: "Actualizar aluno",
				description:
					"Actualiza os dados de um aluno. Basta indicar os campos a alterar.",
				security: [{ bearerAuth: [] }],
				params: baseAlunoParamSchema,
				body: updateAlunoSchema,
			},
			preHandler: [ensureAuthenticated, can(...WRITE_ROLES)],
		},
		UpdateAlunoController,
	);

	server.get(
		"/:id/ocorrencias",
		{
			schema: {
				tags: ["Aluno"],
				summary: "Listar ocorrências do aluno",
				description: "Histórico de ocorrências do aluno, com paginação e filtros por data, gravidade e categoria.",
				security: [{ bearerAuth: [] }],
				params: listAlunoOcorrenciasParamsSchema,
				querystring: listAlunoOcorrenciasQuerySchema,
			},
			preHandler: [ensureAuthenticated, can(...READ_ROLES)],
		},
		ListAlunoOcorrenciasController,
	);
};
