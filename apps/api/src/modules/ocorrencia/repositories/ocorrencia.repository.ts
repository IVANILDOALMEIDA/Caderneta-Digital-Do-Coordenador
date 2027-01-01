import { db } from "@/shared/infra/database";
import { turmaSelect } from "@/modules/aluno/repositories/aluno.select";
import type {
	EstadoMedida,
	FuncaoParticipante,
	Gravidade,
	TipoParticipante,
} from "@/shared/infra/database";

// ---------- Selects (se preferirem, movam para ocorrencia.select.ts) ----------

const alunoResumoSelect = {
	id: true,
	numeroProcesso: true,
	nomeCompleto: true,
	turma: { select: { id: true, designacao: true, anoLectivo: true } },
} as const;

const vinculoAlunoSelect = {
	id: true,
	observacao: true,
	aluno: { select: alunoResumoSelect },
} as const;

const participanteSelect = {
	id: true,
	tipo: true,
	nome: true,
	funcao: true,
	nota: true,
	alunoId: true,
} as const;

// Ocorrência com os alunos e os participantes (testemunhas e intervenientes)
export const ocorrenciaSelect = {
	id: true,
	dataHora: true,
	local: true,
	descricao: true,
	gravidade: true,
	anulada: true,
	anuladaEm: true,
	motivoAnulacao: true,
	criadoEm: true,
	actualizadoEm: true,
	categoria: { select: { id: true, nome: true } },
	turno: { select: { id: true, nome: true } },
	registadaPor: { select: { id: true, nome: true } },
	alunos: {
		select: vinculoAlunoSelect,
		orderBy: { aluno: { nomeCompleto: "asc" } },
	},
	participantes: { select: participanteSelect, orderBy: { id: "asc" } },
} as const;

// Igual ao anterior, mas com as medidas de cada aluno (ficha e histórico)
export const ocorrenciaDetalheSelect = {
	...ocorrenciaSelect,
	alunos: {
		select: {
			...vinculoAlunoSelect,
			medidas: {
				select: {
					id: true,
					descricao: true,
					dataAplicacao: true,
					prazo: true,
					estado: true,
					tipoMedida: { select: { id: true, nome: true } },
				},
				orderBy: { id: "asc" },
			},
		},
		orderBy: { aluno: { nomeCompleto: "asc" } },
	},
} as const;

// Histórico de um aluno: só a ligação deste aluno (observação e medidas dele)
// e o total de alunos da ocorrência, sem dados dos restantes
const ocorrenciaHistoricoSelect = (alunoId: number) =>
	({
		...ocorrenciaSelect,
		alunos: {
			where: { alunoId },
			select: {
				id: true,
				observacao: true,
				medidas: ocorrenciaDetalheSelect.alunos.select.medidas,
			},
		},
		_count: { select: { alunos: true } },
	}) as const;
// ---------- Tipos ----------

export type CreateOcorrenciaData = {
	dataHora: Date;
	local: string;
	descricao: string;
	gravidade: Gravidade;
	categoriaId: number;
	turnoId: number;
	registadaPorId: number;
	alunos: { alunoId: number; observacao?: string }[];
	participantes?: {
		tipo: TipoParticipante;
		nome: string;
		funcao: FuncaoParticipante;
		nota?: string;
		alunoId?: number;
	}[];
};

export type UpdateOcorrenciaData = Partial<{
	dataHora: Date;
	local: string;
	descricao: string;
	gravidade: Gravidade;
	categoriaId: number;
	turnoId: number;
}>;

export type ListOcorrenciasFilters = {
	page: number;
	limit: number;
	search?: string;
	dataInicio?: Date;
	dataFim?: Date;
	turnoId?: number;
	turmaId?: number;
	alunoId?: number;
	categoriaId?: number;
	gravidade?: Gravidade;
	estadoMedida?: EstadoMedida;
	anulada?: boolean;
};

export type ListOcorrenciasByAlunoFilters = {
	page: number;
	limit: number;
	dataInicio?: Date;
	dataFim?: Date;
	gravidade?: Gravidade;
	categoriaId?: number;
};

type OcorrenciaWhere = NonNullable<
	NonNullable<Parameters<typeof db.ocorrencia.findMany>[0]>["where"]
>;

function intervaloDatas(dataInicio?: Date, dataFim?: Date) {
	if (!dataInicio && !dataFim) return {};
	return {
		dataHora: {
			...(dataInicio ? { gte: dataInicio } : {}),
			...(dataFim ? { lte: dataFim } : {}),
		},
	};
}

export class OcorrenciaRepository {
	// ---------- Registo ----------

	// A escrita aninhada do Prisma é atómica: grava a ocorrência, os alunos
	// e os participantes numa só transacção (ou tudo, ou nada)
	create(data: CreateOcorrenciaData) {
		return db.ocorrencia.create({
			data: {
				dataHora: data.dataHora,
				local: data.local,
				descricao: data.descricao,
				gravidade: data.gravidade,
				categoriaId: data.categoriaId,
				turnoId: data.turnoId,
				registadaPorId: data.registadaPorId,
				alunos: {
					create: data.alunos.map((a) => ({
						alunoId: a.alunoId,
						observacao: a.observacao,
					})),
				},
				...(data.participantes && data.participantes.length > 0
					? {
							participantes: {
								create: data.participantes.map((p) => ({
									tipo: p.tipo,
									nome: p.nome,
									funcao: p.funcao,
									nota: p.nota,
									alunoId: p.alunoId,
								})),
							},
						}
					: {}),
			},
			select: ocorrenciaDetalheSelect,
		});
	}

	// ---------- Verificações usadas pelos use cases ----------

	findCategoriaById(id: number) {
		return db.categoriaOcorrencia.findUnique({
			where: { id },
			select: { id: true, activa: true },
		});
	}

	async turnoExists(id: number) {
		const turno = await db.turno.findUnique({
			where: { id },
			select: { id: true },
		});
		return turno !== null;
	}

	findAlunosByIds(ids: number[]) {
		return db.aluno.findMany({
			where: { id: { in: ids } },
			select: { id: true, nomeCompleto: true, activo: true },
		});
	}

	// ---------- Consulta ----------

	async list(filtros: ListOcorrenciasFilters) {
		const condicoes: OcorrenciaWhere[] = [];

		if (filtros.alunoId !== undefined || filtros.turmaId !== undefined) {
			condicoes.push({
				alunos: {
					some: {
						...(filtros.alunoId !== undefined
							? { alunoId: filtros.alunoId }
							: {}),
						...(filtros.turmaId !== undefined
							? { aluno: { turmaId: filtros.turmaId } }
							: {}),
					},
				},
			});
		}

		if (filtros.estadoMedida !== undefined) {
			condicoes.push({
				alunos: {
					some: {
						medidas: { some: { estado: filtros.estadoMedida } },
					},
				},
			});
		}

		if (filtros.search) {
			const termo = {
				contains: filtros.search,
				mode: "insensitive" as const,
			};

			condicoes.push({
				OR: [
					{ local: termo },
					{ descricao: termo },
					{ categoria: { nome: termo } },
					{ participantes: { some: { nome: termo } } },
					{
						alunos: {
							some: {
								aluno: {
									OR: [
										{ nomeCompleto: termo },
										{ numeroProcesso: termo },
									],
								},
							},
						},
					},
				],
			});
		}

		// Por omissão não aparecem as ocorrências anuladas
		const where: OcorrenciaWhere = {
			anulada: filtros.anulada ?? false,
			...(filtros.turnoId !== undefined
				? { turnoId: filtros.turnoId }
				: {}),
			...(filtros.categoriaId !== undefined
				? { categoriaId: filtros.categoriaId }
				: {}),
			...(filtros.gravidade !== undefined
				? { gravidade: filtros.gravidade }
				: {}),
			...intervaloDatas(filtros.dataInicio, filtros.dataFim),
			...(condicoes.length > 0 ? { AND: condicoes } : {}),
		};

		const [total, ocorrencias] = await Promise.all([
			db.ocorrencia.count({ where }),
			db.ocorrencia.findMany({
				where,
				select: ocorrenciaSelect,
				orderBy: [{ dataHora: "desc" }, { id: "desc" }],
				skip: (filtros.page - 1) * filtros.limit,
				take: filtros.limit,
			}),
		]);

		return { total, ocorrencias };
	}

	// Ficha completa, com alunos, participantes e medidas
	findOne(id: number) {
		return db.ocorrencia.findUnique({
			where: { id },
			select: ocorrenciaDetalheSelect,
		});
	}

	// Consulta leve, usada na edição e na anulação
	findBasicById(id: number) {
		return db.ocorrencia.findUnique({
			where: { id },
			select: {
				id: true,
				anulada: true,
				registadaPorId: true,
				categoriaId: true,
				turnoId: true,
			},
		});
	}

	// Histórico do aluno (GET /alunos/:id/ocorrencias)
	// Histórico do aluno (GET /alunos/:id/ocorrencias)
	async listByAluno(alunoId: number, filtros: ListOcorrenciasByAlunoFilters) {
		const where: OcorrenciaWhere = {
			anulada: false,
			alunos: { some: { alunoId } },
			...(filtros.categoriaId !== undefined
				? { categoriaId: filtros.categoriaId }
				: {}),
			...(filtros.gravidade !== undefined
				? { gravidade: filtros.gravidade }
				: {}),
			...intervaloDatas(filtros.dataInicio, filtros.dataFim),
		};

		const [total, ocorrencias] = await Promise.all([
			db.ocorrencia.count({ where }),
			db.ocorrencia.findMany({
				where,
				select: ocorrenciaHistoricoSelect(alunoId),
				orderBy: [{ dataHora: "desc" }, { id: "desc" }],
				skip: (filtros.page - 1) * filtros.limit,
				take: filtros.limit,
			}),
		]);

		return { total, ocorrencias };
	}

	findTurmaById(id: number) {
		return db.turma.findUnique({ where: { id }, select: turmaSelect });
	}

	// Ocorrências com pelo menos um aluno da turma. O filtro "some" devolve
	// cada ocorrência uma só vez, mesmo que vários alunos da turma estejam nela
	listByTurma(turmaId: number) {
		return db.ocorrencia.findMany({
			where: {
				anulada: false,
				alunos: { some: { aluno: { turmaId } } },
			},
			select: ocorrenciaSelect,
			orderBy: [{ dataHora: "desc" }, { id: "desc" }],
		});
	}
	// ---------- Edição, anulação e restauro ----------

	update(id: number, data: UpdateOcorrenciaData) {
		return db.ocorrencia.update({
			where: { id },
			data,
			select: ocorrenciaSelect,
		});
	}

	anular(id: number, motivo: string) {
		return db.ocorrencia.update({
			where: { id },
			data: {
				anulada: true,
				anuladaEm: new Date(),
				motivoAnulacao: motivo,
			},
			select: ocorrenciaSelect,
		});
	}

	restaurar(id: number) {
		return db.ocorrencia.update({
			where: { id },
			data: { anulada: false },
			select: ocorrenciaSelect,
		});
	}

	// ---------- Alunos da ocorrência ----------

	listAlunos(ocorrenciaId: number) {
		return db.ocorrenciaAluno.findMany({
			where: { ocorrenciaId },
			select: vinculoAlunoSelect,
			orderBy: { aluno: { nomeCompleto: "asc" } },
		});
	}

	findAlunoLinks(ocorrenciaId: number, alunoIds: number[]) {
		return db.ocorrenciaAluno.findMany({
			where: { ocorrenciaId, alunoId: { in: alunoIds } },
			select: { alunoId: true },
		});
	}

	async addAlunos(
		ocorrenciaId: number,
		alunos: { alunoId: number; observacao?: string }[],
	) {
		const [, vinculos] = await db.$transaction([
			db.ocorrenciaAluno.createMany({
				data: alunos.map((a) => ({
					ocorrenciaId,
					alunoId: a.alunoId,
					observacao: a.observacao,
				})),
			}),
			db.ocorrenciaAluno.findMany({
				where: { ocorrenciaId },
				select: vinculoAlunoSelect,
				orderBy: { aluno: { nomeCompleto: "asc" } },
			}),
		]);

		return vinculos;
	}

	countAlunos(ocorrenciaId: number) {
		return db.ocorrenciaAluno.count({ where: { ocorrenciaId } });
	}

	// Para impedir retirar um aluno que já tem medidas nesta ocorrência
	countMedidasDoAluno(ocorrenciaId: number, alunoId: number) {
		return db.medida.count({
			where: { ocorrenciaAluno: { ocorrenciaId, alunoId } },
		});
	}

	removeAluno(ocorrenciaId: number, alunoId: number) {
		return db.ocorrenciaAluno.delete({
			where: { ocorrenciaId_alunoId: { ocorrenciaId, alunoId } },
			select: { id: true },
		});
	}
}
