import { NotFoundError } from "@/shared/kernel/errors/defaults";
import { type Either, left, right } from "@/shared/kernel/errors/either";
import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { AlunoEncarregado } from "@/shared/infra/database";
import { UpdateParentescoEncarregadoDTO } from "../dto/update-parentesco-encarregado.dto";

export class UpdateParentescoEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}

	async execute(
		encarregadoId: number,
		data: UpdateParentescoEncarregadoDTO,
	): Promise<Either<NotFoundError, AlunoEncarregado>> {
		const associacao = await this.repository.findAssociacao(
			encarregadoId,
			data.alunoId,
		);

		if (!associacao) {
			return left(
				new NotFoundError(
					"Associação entre encarregado e aluno não encontrada.",
				),
			);
		}

		const updated = await this.repository.actualizarParentesco(
			encarregadoId,
			data.alunoId,
			data.parentesco.trim(),
		);

		return right(updated);
	}
}

export const updateParentescoEncarregadoUseCase =
	new UpdateParentescoEncarregadoUseCase(new EncarregadoRepository());
