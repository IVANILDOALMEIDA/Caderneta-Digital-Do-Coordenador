import { AppError } from "@/shared/kernel/errors/defaults";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

export class RestoreOcorrenciaUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(id: number) {
		const ocorrencia = await this.repository.findBasicById(id);
		if (!ocorrencia) {
			throw new AppError("Ocorrência não encontrada.", 404);
		}

		if (!ocorrencia.anulada) {
			throw new AppError(
				"A ocorrência não está anulada, por isso não pode ser restaurada.",
				409,
			);
		}

		// Só volta a marcá-la como activa: os dados, os alunos, os participantes
		// e o motivo da anulação continuam registados
		return this.repository.restaurar(id);
	}
}

export const restoreOcorrenciaUseCase = new RestoreOcorrenciaUseCase(
	new OcorrenciaRepository(),
);
