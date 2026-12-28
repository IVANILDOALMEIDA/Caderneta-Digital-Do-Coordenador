import { TurmaRepository } from "../repositories/turma.repository";
import { Turma } from "@/shared/infra/database";
import { Either, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";

interface FindAllTurmaInput extends PaginationParams {
    path: string;
}
export class FindAllTurmaUseCase {
    constructor(private readonly repository: TurmaRepository) {}
     async execute(input: FindAllTurmaInput): Promise<Either<AppError, Pagination<Turma>>> {
        const result = await this.repository.findAll(input);
		return right(result)
    }
}

export const findAllTurmaUseCase = new FindAllTurmaUseCase(new TurmaRepository())