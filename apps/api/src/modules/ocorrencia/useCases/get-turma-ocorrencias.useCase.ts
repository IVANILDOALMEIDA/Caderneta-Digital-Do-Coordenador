import { AppError } from "@/shared/kernel/errors/defaults";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

export class GetTurmaOcorrenciasUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(turmaId: number) {
		const turma = await this.repository.findTurmaById(turmaId);
		if (!turma) {
			throw new AppError("Turma não encontrada.", 404);
		}

		// As ocorrências anuladas não entram no resumo
		const ocorrencias = await this.repository.listByTurma(turmaId);

		return {
			turma,
			total: ocorrencias.length,
			items: ocorrencias,
		};
	}
}

export const getTurmaOcorrenciasUseCase = new GetTurmaOcorrenciasUseCase(
	new OcorrenciaRepository(),
);