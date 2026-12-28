import { TurmaRepository } from "../repositories/turma.repository";
import { Turma } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class RestoreTurmaUseCase {
    constructor(private readonly repository: TurmaRepository) {}
    async execute(turmaId: number): Promise<Either<InternalServerError, Turma>>  {
        const turma = await this.repository.restore(turmaId);

		if (!turma) {
			return left(new InternalServerError("Erro ao reativar o turma."));
		}

        return right(turma);
    }
}

export const restoreTurmaUseCase = new RestoreTurmaUseCase(new TurmaRepository())