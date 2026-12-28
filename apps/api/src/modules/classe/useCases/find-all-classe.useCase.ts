import { ClasseRepository } from "../repositories/classe.repository";
import { Classe } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";

export class FindAllClasseUseCase {
    constructor(private readonly repository: ClasseRepository) {}
    async execute(): Promise<Either<AppError, Classe[]>>  {
        const classe = await this.repository.findAll();
        return right(classe ?? []);
    }
}

export const findAllClasseUseCase = new FindAllClasseUseCase(new ClasseRepository())