import { ConflictError, NotFoundError } from "@/shared/kernel/errors/defaults";
import { type Either, left, right } from "@/shared/kernel/errors/either";
import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { AlunoEncarregado } from "@/shared/infra/database";

export class DesassociarAlunoEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}

	async execute(
		encarregadoId: number,
		alunoId: number,
	): Promise<Either<NotFoundError | ConflictError, AlunoEncarregado>> {
		const associacao = await this.repository.findAssociacao(
			encarregadoId,
			alunoId,
		);

		if (!associacao) {
			return left(
				new NotFoundError(
					"Associação entre encarregado e aluno não encontrada.",
				),
			);
		}

		if (associacao.contactos && associacao.contactos.length > 0) {
			return left(
				new ConflictError(
					"Não é possível remover a associação porque existem contactos registados.",
				),
			);
		}

		const deleted = await this.repository.desassociarAluno(
			encarregadoId,
			alunoId,
		);

		return right(deleted);
	}
}

export const desassociarAlunoEncarregadoUseCase =
	new DesassociarAlunoEncarregadoUseCase(new EncarregadoRepository());
