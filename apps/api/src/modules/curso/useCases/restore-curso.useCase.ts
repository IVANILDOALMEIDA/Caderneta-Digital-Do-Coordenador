import { CursoRepository } from "../repositories/curso.repository";
import { Curso } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class RestoreCursoUseCase {
    constructor(private readonly repository: CursoRepository) {}
    async execute(cursoId: number): Promise<Either<InternalServerError, Curso>>  {
        const curso = await this.repository.restore(cursoId);

		if (!curso) {
			return left(new InternalServerError("Erro ao reativar o curso."));
		}

        return right(curso);
    }
}

export const restoreCursoUseCase = new RestoreCursoUseCase(new CursoRepository())