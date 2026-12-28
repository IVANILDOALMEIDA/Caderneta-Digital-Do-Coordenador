import { TurmaRepository } from "../repositories/turma.repository";
import { Turma } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class DeleteTurmaUseCase {
    constructor(private readonly repository: TurmaRepository) {}
    async execute(turmaId: number): Promise<Either<InternalServerError, Turma>>  {
        const turma = await this.repository.softDelete(turmaId);

		if (!turma) {
			return left(new InternalServerError("Erro ao apagar turma."));
		}

        return right(turma);
    }
}

export const deleteTurmaUseCase = new DeleteTurmaUseCase(new TurmaRepository())