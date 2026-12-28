import { ClasseRepository } from "../repositories/classe.repository";
import { Classe } from "@/shared/infra/database";
import { Either, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";
interface FindAllClasseInput extends PaginationParams {
	path: string;
}
export class FindAllClasseUseCase {
    constructor(private readonly repository: ClasseRepository) {}
    async execute(input: FindAllClasseInput): Promise<Either<AppError, Pagination<Classe>>>  {
        const result = await this.repository.findAll(input);
		return right(result);
    }
}

export const findAllClasseUseCase = new FindAllClasseUseCase(new ClasseRepository())