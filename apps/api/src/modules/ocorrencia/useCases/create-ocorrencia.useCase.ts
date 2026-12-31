import { AppError } from "@/shared/kernel/errors/defaults";
import type { CreateOcorrenciaDTO } from "../dto/create-ocorrencia.dto";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

export class CreateOcorrenciaUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(input: CreateOcorrenciaDTO, registadaPorId: number) {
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

		const turnoExists = await this.repository.turnoExists(input.turnoId);
		if (!turnoExists) {
			throw new AppError(
				"O turno indicado não existe. Escolha um turno da lista.",
				422,
			);
		}

		// Verifica de uma só vez os alunos envolvidos e os alunos indicados como participantes
		const participantes = input.participantes ?? [];
		const idsEnvolvidos = input.alunos.map((a) => a.alunoId);
		const idsParticipantes = participantes.flatMap((p) =>
			p.alunoId !== undefined ? [p.alunoId] : [],
		);
		const idsParaVerificar = [
			...new Set([...idsEnvolvidos, ...idsParticipantes]),
		];

		const encontrados =
			await this.repository.findAlunosByIds(idsParaVerificar);
		const alunosPorId = new Map(encontrados.map((a) => [a.id, a]));

		const inexistentes = idsParaVerificar.filter(
			(id) => !alunosPorId.has(id),
		);
		if (inexistentes.length > 0) {
			throw new AppError(
				`Os seguintes alunos não existem: ${inexistentes.join(", ")}. Verifique os identificadores indicados.`,
				422,
			);
		}

		const desactivados = idsEnvolvidos
			.map((id) => alunosPorId.get(id))
			.filter((aluno) => aluno !== undefined && !aluno.activo)
			.map((aluno) => aluno?.nomeCompleto);
		if (desactivados.length > 0) {
			throw new AppError(
				`Não é possível associar alunos desactivados: ${desactivados.join(", ")}. Retire-os da lista ou reactive-os primeiro.`,
				422,
			);
		}

		return this.repository.create({
			dataHora: new Date(input.dataHora),
			local: input.local,
			descricao: input.descricao,
			gravidade: input.gravidade,
			categoriaId: input.categoriaId,
			turnoId: input.turnoId,
			registadaPorId,
			alunos: input.alunos,
			participantes: input.participantes,
		});
	}
}

export const createOcorrenciaUseCase = new CreateOcorrenciaUseCase(
	new OcorrenciaRepository(),
);
