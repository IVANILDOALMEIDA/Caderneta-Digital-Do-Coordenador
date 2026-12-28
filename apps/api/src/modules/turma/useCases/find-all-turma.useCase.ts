import { TurmaRepository } from "../repositories/turma.repository";
import { Turma } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";

export class FindAllTurmaUseCase {
    constructor(private readonly repository: TurmaRepository) {}
    async execute(): Promise<Either<AppError, Turma[]>>  {
        const turmas = await this.repository.findAll();
        return right(turmas ?? []);
    }
}

export const findAllTurmaUseCase = new FindAllTurmaUseCase(new TurmaRepository())