import { CursoRepository } from "../repositories/curso.repository";
import { Curso } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError } from "@/shared/kernel/errors/defaults";

export class FindOneCursoUseCase {
    constructor(private readonly repository: CursoRepository) {}
    async execute(cursoId: number): Promise<Either<ConflictError, Curso>>  {
        const curso = await this.repository.findOne(cursoId);

        if (!curso) {
           return left(new ConflictError("Curso não existe."));
        }

        return right(curso);
    }
}

export const findOneCursoUseCase = new FindOneCursoUseCase(new CursoRepository())