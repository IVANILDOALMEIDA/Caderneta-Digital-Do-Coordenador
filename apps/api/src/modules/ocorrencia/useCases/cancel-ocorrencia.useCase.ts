import { AppError } from "@/shared/kernel/errors/defaults";
import type { CancelOcorrenciaDTO } from "../dto/cancel-ocorrencia.dto";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

export class CancelOcorrenciaUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(id: number, input: CancelOcorrenciaDTO) {
		const ocorrencia = await this.repository.findBasicById(id);
		if (!ocorrencia) {
			throw new AppError("Ocorrência não encontrada.", 404);
		}

		if (ocorrencia.anulada) {
			throw new AppError("A ocorrência já está anulada.", 409);
		}

		// Só marca como anulada: a ocorrência, os alunos e os participantes
		// continuam na base de dados, e o motivo fica registado
		return this.repository.anular(id, input.motivo);
	}
}

export const cancelOcorrenciaUseCase = new CancelOcorrenciaUseCase(
	new OcorrenciaRepository(),
);
