import { CursoRepository } from "../repositories/curso.repository";
import { Curso } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class DeleteCursoUseCase {
    constructor(private readonly repository: CursoRepository) {}
    async execute(cursoId: number): Promise<Either<InternalServerError, Curso>>  {
        const curso = await this.repository.softDelete(cursoId);

		if (!curso) {
			return left(new InternalServerError("Erro ao apagar curso."));
		}

        return right(curso);
    }
}

export const deleteCursoUseCase = new DeleteCursoUseCase(new CursoRepository())