import { CursoRepository } from "../repositories/curso.repository";
import { Curso } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { CreateCursoDTO } from "../dto/create-curso.dto";

export class CreateCursoUseCase {
    constructor(private readonly repository: CursoRepository) {}
    async execute(data: CreateCursoDTO): Promise<Either<ConflictError | InternalServerError, Curso>>  {
        const cursoAlreadyExists = await this.repository.findByName(data.nome);

        if (cursoAlreadyExists) {
           return left(new ConflictError("Curso já existe."));
        }

        const curso = await this.repository.create(data);

		if (!curso) {
			return left(new InternalServerError("Erro ao criar curso."));
		}

        return right(curso);
    }
}

export const createCursoUseCase = new CreateCursoUseCase(new CursoRepository())