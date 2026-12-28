import { CursoRepository } from "../repositories/curso.repository";
import { Curso } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";

export class FindAllCursoUseCase {
    constructor(private readonly repository: CursoRepository) {}
    async execute(): Promise<Either<AppError, Curso[]>>  {
        const curso = await this.repository.findAll();
        return right(curso ?? []);
    }
}

export const findAllCursoUseCase = new FindAllCursoUseCase(new CursoRepository())