import { CursoRepository } from "../repositories/curso.repository";
import { Curso } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { UpdateCursoDTO } from "../dto/update-curso.dto";

export class UpdateCursoUseCase {
    constructor(private readonly repository: CursoRepository) {}
    async execute(cursoId: number, data: UpdateCursoDTO): Promise<Either<ConflictError | InternalServerError, Curso>>  {
        const cursoAlreadyExists = await this.repository.findOne(cursoId);

        if (!cursoAlreadyExists) {
           return left(new ConflictError("Curso não existe."));
        }

        const curso = await this.repository.update(cursoId, data);

		if (!curso) {
			return left(new InternalServerError("Erro ao actializar o curso."));
		}

        return right(curso);
    }
}

export const updateCursoUseCase = new UpdateCursoUseCase(new CursoRepository())