import { AppError } from "@/shared/kernel/errors/defaults";
import type { UpdateOcorrenciaDTO } from "../dto/update-ocorrencia.dto";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

export class UpdateOcorrenciaUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(id: number, input: UpdateOcorrenciaDTO) {
		const ocorrencia = await this.repository.findBasicById(id);
		if (!ocorrencia) {
			throw new AppError("Ocorrência não encontrada.", 404);
		}

		if (ocorrencia.anulada) {
			throw new AppError(
				"Não é possível editar uma ocorrência anulada. Restaure-a primeiro.",
				409,
			);
		}

		// A categoria só é verificada se mudou: assim, uma ocorrência cuja categoria
		// foi entretanto desactivada continua a poder ser corrigida noutros campos
		if (
			input.categoriaId !== undefined &&
			input.categoriaId !== ocorrencia.categoriaId
		) {
			const categoria = await this.repository.findCategoriaById(
				input.categoriaId,
			);
			if (!categoria) {
				throw new AppError(
					"A categoria indicada não existe. Escolha uma categoria da lista.",
					422,
				);
			}
			if (!categoria.activa) {
				throw new AppError(
					"A categoria indicada está desactivada. Escolha outra categoria.",
					422,
				);
			}
		}

		if (
			input.turnoId !== undefined &&
			input.turnoId !== ocorrencia.turnoId
		) {
			const turnoExists = await this.repository.turnoExists(
				input.turnoId,
			);
			if (!turnoExists) {
				throw new AppError(
					"O turno indicado não existe. Escolha um turno da lista.",
					422,
				);
			}
		}

		return this.repository.update(id, {
			...(input.dataHora !== undefined && {
				dataHora: new Date(input.dataHora),
			}),
			...(input.local !== undefined && { local: input.local }),
			...(input.descricao !== undefined && {
				descricao: input.descricao,
			}),
			...(input.gravidade !== undefined && {
				gravidade: input.gravidade,
			}),
			...(input.categoriaId !== undefined && {
				categoriaId: input.categoriaId,
			}),
			...(input.turnoId !== undefined && { turnoId: input.turnoId }),
		});
	}
}

export const updateOcorrenciaUseCase = new UpdateOcorrenciaUseCase(
	new OcorrenciaRepository(),
);
