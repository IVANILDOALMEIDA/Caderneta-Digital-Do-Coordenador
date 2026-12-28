import { TurmaRepository } from "../repositories/turma.repository";
import { Turma } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { CreateTurmaDTO } from "../dto/create-turma.dto";

export class CreateTurmaUseCase {
    constructor(private readonly repository: TurmaRepository) {}
    async execute(data: CreateTurmaDTO): Promise<Either<ConflictError | InternalServerError, Turma>>  {
        // const turmaAlreadyExists = await this.repository.findOne(data.name);

        // if (turmaAlreadyExists) {
        //    return left(new ConflictError("Turma já existe."));
        // }

        const turma = await this.repository.create(data);

		if (!turma) {
			return left(new InternalServerError("Erro ao criar turma."));
		}

        return right(turma);
    }
}

export const createTurmaUseCase = new CreateTurmaUseCase(new TurmaRepository())