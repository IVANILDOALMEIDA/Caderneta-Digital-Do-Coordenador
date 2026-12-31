import { db } from "@/shared/infra/database";
import type { ListAlunosDTO } from "../dto/list-alunos.dto";
import { alunoSelect } from "./aluno.select";

export type CreateAlunoData = {
	numeroProcesso: string;
	nomeCompleto: string;
	dataNascimento: Date;
	turmaId: number;
};

export type UpdateAlunoData = Partial<CreateAlunoData>;

export class AlunoRepository {
	// Listagem com pesquisa por nome ou número de processo e filtro por turma
	async list(filtros: ListAlunosDTO) {
		// Filtros que dependem da turma (turno, curso, classe)
		const filtrosTurma = {
			...(filtros.turnoId !== undefined
				? { turnoId: filtros.turnoId }
				: {}),
			...(filtros.cursoId !== undefined
				? { cursoId: filtros.cursoId }
				: {}),
			...(filtros.classeId !== undefined
				? { classeId: filtros.classeId }
				: {}),
		};

		const where = {
			activo: filtros.activo,
			...(filtros.nome
				? {
						nomeCompleto: {
							contains: filtros.nome,
							mode: "insensitive" as const,
						},
					}
				: {}),
			...(filtros.turmaId !== undefined
				? { turmaId: filtros.turmaId }
				: {}),
			...(Object.keys(filtrosTurma).length > 0
				? { turma: filtrosTurma }
				: {}),
		};

		const [total, alunos] = await Promise.all([
			db.aluno.count({ where }),
			db.aluno.findMany({
				where,
				select: alunoSelect,
				orderBy: [{ nomeCompleto: "asc" }, { id: "asc" }],
				skip: (filtros.pagina - 1) * filtros.limite,
				take: filtros.limite,
			}),
		]);

		return { total, alunos };
	}

	// Ficha completa do aluno
	findOne(id: number) {
		return db.aluno.findUnique({
			where: { id },
			select: {
				...alunoSelect,
				criadoEm: true,
				actualizadoEm: true,
				// Vazio até se implementar o RF14 (encarregados)
				encarregados: {
					select: {
						parentesco: true,
						encarregado: {
							select: {
								id: true,
								nomeCompleto: true,
								telefone: true,
							},
						},
					},
				},
			},
		});
	}

	findById(id: number) {
		return db.aluno.findUnique({
			where: { id },
			select: {
				...alunoSelect,
				criadoEm: true,
				actualizadoEm: true,
				// Vazio até se implementar o RF14 (encarregados)
				encarregados: {
					select: {
						parentesco: true,
						encarregado: {
							select: {
								id: true,
								nomeCompleto: true,
								telefone: true,
							},
						},
					},
				},
			},
		});
	}

	// Consulta leve, usada na edição
	findBasicById(id: number) {
		return db.aluno.findUnique({
			where: { id },
			select: { id: true, numeroProcesso: true },
		});
	}

	findByNumeroProcesso(numeroProcesso: string) {
		return db.aluno.findUnique({
			where: { numeroProcesso },
			select: { id: true },
		});
	}

	async turmaExists(id: number) {
		const turma = await db.turma.findUnique({
			where: { id },
			select: { id: true },
		});
		return turma !== null;
	}

	findTurmaById(id: number) {
		return db.turma.findUnique({ where: { id }, select: { id: true } });
	}

	create(data: CreateAlunoData) {
		return db.aluno.create({ data, select: alunoSelect });
	}

	update(id: number, data: UpdateAlunoData) {
		return db.aluno.update({ where: { id }, data, select: alunoSelect });
	}
}

// Tipos derivados do que o repository devolve (usados nos Either dos use cases)
export type AlunoResumo = Awaited<ReturnType<AlunoRepository["create"]>>;
export type AlunoFicha = NonNullable<
	Awaited<ReturnType<AlunoRepository["findOne"]>>
>;
