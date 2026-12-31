import { AppError } from "@/shared/kernel/errors/defaults";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

export class GetOcorrenciaUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(id: number) {
		const ocorrencia = await this.repository.findOne(id);

		if (!ocorrencia) {
			throw new AppError("Ocorrência não encontrada.", 404);
		}

		return ocorrencia;
	}
}

export const getOcorrenciaUseCase = new GetOcorrenciaUseCase(
	new OcorrenciaRepository(),
);
