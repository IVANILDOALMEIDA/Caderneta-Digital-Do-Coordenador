import type { ListOcorrenciasDTO } from "../dto/list-ocorrencias.dto";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

// "2026-12-10" -> início do dia (UTC)
function inicioDoDia(valor: string): Date {
	return new Date(`${valor}T00:00:00.000Z`);
}

// "2026-12-10" -> último instante do dia (UTC), para a data de fim incluir o dia inteiro
function fimDoDia(valor: string): Date {
	return new Date(`${valor}T23:59:59.999Z`);
}

export class ListOcorrenciasUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(input: ListOcorrenciasDTO) {
		const { total, ocorrencias } = await this.repository.list({
			page: input.page,
			limit: input.limit,
			search: input.search || undefined,
			dataInicio: input.dataInicio
				? inicioDoDia(input.dataInicio)
				: undefined,
			dataFim: input.dataFim ? fimDoDia(input.dataFim) : undefined,
			turnoId: input.turnoId,
			turmaId: input.turmaId,
			alunoId: input.alunoId,
			categoriaId: input.categoriaId,
			gravidade: input.gravidade,
			estadoMedida: input.estadoMedida,
			anulada: input.anulada,
		});

		return {
			items: ocorrencias,
			meta: {
				total,
				page: input.page,
				limit: input.limit,
				totalPages: Math.ceil(total / input.limit),
			},
		};
	}
}

export const listOcorrenciasUseCase = new ListOcorrenciasUseCase(
	new OcorrenciaRepository(),
);
