import { CursoRepository } from "../repositories/curso.repository";
import { Curso } from "@/shared/infra/database";
import { Either, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";
interface FindAllCursoInput extends PaginationParams {
    path: string;
}
export class FindAllCursoUseCase {
    constructor(private readonly repository: CursoRepository) {}
    async execute(input: FindAllCursoInput): Promise<Either<AppError, Pagination<Curso>>>  {
        const result = await this.repository.findAll(input);
		return right(result)
    }
}

export const findAllCursoUseCase = new FindAllCursoUseCase(new CursoRepository())