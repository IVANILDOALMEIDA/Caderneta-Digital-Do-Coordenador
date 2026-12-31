import { AppError } from "@/shared/kernel/errors/defaults";
import { dateOnlyToDate } from "@/shared/kernel/date.utils";
import type { ListAlunoOcorrenciasQueryDTO } from "../dto/list-aluno-ocorrencias.dto";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

const UM_DIA_MS = 24 * 60 * 60 * 1000;

export class ListAlunoOcorrenciasUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(alunoId: number, input: ListAlunoOcorrenciasQueryDTO) {
		// O histórico de um aluno desactivado continua consultável
		const [aluno] = await this.repository.findAlunosByIds([alunoId]);
		if (!aluno) {
			throw new AppError("Aluno não encontrado.", 404);
		}

		// As ocorrências anuladas não entram no histórico do aluno
		const { total, ocorrencias } = await this.repository.listByAluno(
			alunoId,
			{
				page: input.page,
				limit: input.limit,
				dataInicio: input.dataInicio
					? dateOnlyToDate(input.dataInicio)
					: undefined,
				// A data de fim inclui o dia inteiro
				dataFim: input.dataFim
					? new Date(
							dateOnlyToDate(input.dataFim).getTime() +
								UM_DIA_MS -
								1,
						)
					: undefined,
				gravidade: input.gravidade,
				categoriaId: input.categoriaId,
			},
		);

		const items = ocorrencias.map(({ alunos, _count, ...ocorrencia }) => ({
			...ocorrencia,
			// Quantos alunos a ocorrência envolve, sem expor os restantes
			totalAlunos: _count.alunos,
			// A ligação deste aluno à ocorrência: observação individual e medidas
			associacao: alunos[0] ?? null,
		}));

		return {
			items,
			meta: {
				total,
				page: input.page,
				limit: input.limit,
				totalPages: Math.ceil(total / input.limit),
			},
		};
	}
}

export const listAlunoOcorrenciasUseCase = new ListAlunoOcorrenciasUseCase(
	new OcorrenciaRepository(),
);
