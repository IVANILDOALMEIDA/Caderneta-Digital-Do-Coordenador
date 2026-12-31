import { db, EstadoMedida, Medida } from "@/shared/infra/database";
import { CreateMedidaDTO } from "../dto/create-medida.dto";
import { UpdateMedidaDTO } from "../dto/update-medida.dto";
import {
	Pagination,
	PaginationParams,
} from "@/shared/kernel/types/pagination.type";

interface FindAllParams extends PaginationParams {
	path: string;
	estado?: EstadoMedida;
	tipoMedidaId?: number;
	ocorrenciaId?: number;
	alunoId?: number;
	atrasada?: boolean;
	pendenteOuAtrasada?: boolean;
}

export class MedidaRepository {
	async findAll({
		page = 1,
		limit = 10,
		path,
		estado,
		alunoId,
		ocorrenciaId,
		tipoMedidaId,
		atrasada,
		pendenteOuAtrasada,
	}: FindAllParams): Promise<Pagination<Medida>> {
		const skip = (page - 1) * limit;

		const hoje = new Date();
		hoje.setHours(0, 0, 0, 0);

		const emAberto: EstadoMedida[] = [
			EstadoMedida.PENDENTE,
			EstadoMedida.EM_CURSO,
		];

		const andConditions = [];

		if (estado) {
			andConditions.push({ estado });
		}

		if (tipoMedidaId) {
			andConditions.push({ tipoMedidaId });
		}

		if (ocorrenciaId || alunoId) {
			andConditions.push({
				ocorrenciaAluno: {
					...(ocorrenciaId ? { ocorrenciaId } : {}),
					...(alunoId ? { alunoId } : {}),
				},
			});
		}

		if (atrasada) {
			andConditions.push({
				prazo: { lt: hoje },
				estado: { in: emAberto },
			});
		}

		if (pendenteOuAtrasada) {
			andConditions.push({
				OR: [
					{ estado: EstadoMedida.PENDENTE },
					{
						prazo: { lt: hoje },
						estado: { in: emAberto },
					},
				],
			});
		}

		const where = andConditions.length > 0 ? { AND: andConditions } : {};

		const [data, total] = await Promise.all([
			db.medida.findMany({
				where,
				skip,
				take: limit,
				orderBy: { id: "asc" },
			}),
			db.medida.count({ where }),
		]);

		const lastPage = Math.max(1, Math.ceil(total / limit));
		const from = total === 0 ? 0 : skip + 1;
		const to = total === 0 ? 0 : skip + data.length;

		return {
			data,
			meta: {
				currentPage: page,
				from,
				lastPage,
				path,
				perPage: limit,
				to,
				total,
			},
		};
	}

	async findOne(medidaId: number) {
		return db.medida.findUnique({ where: { id: medidaId } });
	}

	async findTipoMedidaActivaById(tipoMedidaId: number) {
		return db.tipoMedida.findFirst({
			where: { id: tipoMedidaId, activo: true },
		});
	}

	async findOcorrenciaAlunoById(ocorrenciaAlunoId: number) {
		return db.ocorrenciaAluno.findUnique({
			where: { id: ocorrenciaAlunoId },
			include: {
				ocorrencia: {
					select: {
						id: true,
						anulada: true,
					},
				},
				aluno: {
					select: {
						id: true,
						activo: true,
					},
				},
			},
		});
	}

	async create(data: CreateMedidaDTO & { userId: number }) {
		return db.$transaction(async (tx) => {
			const medida = await tx.medida.create({
				data: {
					descricao: data.descricao,
					dataAplicacao: data.dataAplicacao,
					prazo: data.prazo,
					estado: data.estado,

					ocorrenciaAluno: {
						connect: { id: data.ocorrenciaAlunoId },
					},
					tipoMedida: { connect: { id: data.tipoMedidaId } },
					registadaPor: { connect: { id: data.userId } },
				},
			});

			await tx.historicoEstadoMedida.create({
				data: {
					medidaId: medida.id,
					estadoAnterior: null,
					estadoNovo: medida.estado,
					alteradoPorId: data.userId,
					nota: "Criação da medida",
				},
			});

			return medida;
		});
	}

	async update(medidaId: number, data: UpdateMedidaDTO) {
		return db.medida.update({
			where: { id: medidaId },
			data: {
				descricao: data.descricao,
				dataAplicacao: data.dataAplicacao,
				prazo: data.prazo,
			},
		});
	}

	async softDelete(medidaId: number) {
		return await db.medida.update({
			where: { id: medidaId },
			data: { activo: false },
		});
	}

	async changeEstado(
		id: number,
		estadoAnterior: EstadoMedida,
		estadoNovo: EstadoMedida,
		alteradoPorId: number,
		nota?: string,
	) {
		return db.$transaction(async (tx) => {
			await tx.medida.update({
				where: { id },
				data: { estado: estadoNovo },
			});

			await tx.historicoEstadoMedida.create({
				data: {
					medidaId: id,
					estadoAnterior,
					estadoNovo,
					alteradoPorId,
					nota,
				},
			});

			return tx.medida.findUniqueOrThrow({
				where: { id },
			});
		});
	}

	async delete(id: number) {
		return db.$transaction(async (tx) => {
			await tx.historicoEstadoMedida.deleteMany({
				where: { medidaId: id },
			});

			await tx.notificacao.deleteMany({
				where: { medidaId: id },
			});

			return tx.medida.delete({
				where: { id },
			});
		});
	}
}
