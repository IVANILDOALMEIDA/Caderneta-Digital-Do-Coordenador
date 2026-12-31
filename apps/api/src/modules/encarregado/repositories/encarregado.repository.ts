import { db, Encarregado, Prisma } from "@/shared/infra/database";
import { CreateEncarregadoDTO } from "../dto/create-encarregado.dto";
import { UpdateEncarregadoDTO } from "../dto/update-encarregado.dto";
import {
	Pagination,
	PaginationParams,
} from "@/shared/kernel/types/pagination.type";
import { AssociarAlunoDTO } from "../dto/associar-aluno-encarregado.dto";

interface FindAllParams extends PaginationParams {
	path: string;
	activo?: boolean;
	search?: string;
}

export class EncarregadoRepository {
	async findAll({
		page = 1,
		limit = 10,
		path,
		search,
		activo,
	}: FindAllParams): Promise<Pagination<Encarregado>> {
		const skip = (page - 1) * limit;
		const where: Prisma.EncarregadoWhereInput = {
			...(activo !== undefined ? { activo } : {}),
			...(search
				? {
						OR: [
							{
								nomeCompleto: {
									contains: search,
									mode: "insensitive",
								},
							},
							{
								telefone: {
									contains: search,
									mode: "insensitive",
								},
							},
						],
					}
				: {}),
		};

		const [data, total] = await Promise.all([
			db.encarregado.findMany({
				where,
				skip,
				take: limit,
				orderBy: { id: "asc" },
			}),
			db.encarregado.count({ where }),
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

	async findOne(encarregadoId: number, activo?: boolean) {
		if (activo === undefined) {
			return db.encarregado.findUnique({ where: { id: encarregadoId } });
		}

		return db.encarregado.findFirst({
			where: { id: encarregadoId, activo },
		});
	}

	async create(data: CreateEncarregadoDTO) {
		return db.encarregado.create({
			data: {
				nomeCompleto: data.nomeCompleto,
				telefone: data.telefone,
				activo: data.activo ?? true,
			},
		});
	}

	async update(encarregadoId: number, data: UpdateEncarregadoDTO) {
		return await db.encarregado.update({
			where: { id: encarregadoId },
			data: {
				nomeCompleto: data.nomeCompleto,
				activo: data.activo,
				telefone: data.telefone,
			},
		});
	}

	async findAlunoById(alunoId: number) {
		return db.aluno.findUnique({
			where: { id: alunoId },
			select: { id: true, activo: true },
		});
	}

	async findAssociacao(encarregadoId: number, alunoId: number) {
		return db.alunoEncarregado.findUnique({
			where: {
				alunoId_encarregadoId: { alunoId, encarregadoId },
			},
			include: {
				contactos: true,
			},
		});
	}

	async associarAluno(
		encarregadoId: number,
		data: AssociarAlunoDTO & { alunoId: number },
	) {
		return await db.alunoEncarregado.create({
			data: {
				parentesco: data.parentesco,
				alunoId: data.alunoId,
				encarregadoId,
			},
		});
	}

	async actualizarParentesco(
		encarregadoId: number,
		alunoId: number,
		parentesco: string,
	) {
		return db.alunoEncarregado.update({
			where: { alunoId_encarregadoId: { alunoId, encarregadoId } },
			data: { parentesco },
		});
	}

	async desassociarAluno(encarregadoId: number, alunoId: number) {
		return db.alunoEncarregado.delete({
			where: { alunoId_encarregadoId: { alunoId, encarregadoId } },
		});
	}
}
