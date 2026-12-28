import { TurmaRepository } from "../repositories/turma.repository";
import { Turma } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError } from "@/shared/kernel/errors/defaults";

export class FindOneTurmaUseCase {
    constructor(private readonly repository: TurmaRepository) {}
    async execute(turmaId: number): Promise<Either<ConflictError, Turma>>  {
        const turma = await this.repository.findOne(turmaId);

        if (!turma) {
           return left(new ConflictError("Turma não existe."));
        }

        return right(turma);
    }
}

export const findOneTurmaUseCase = new FindOneTurmaUseCase(new TurmaRepository())