import { TurmaRepository } from "../repositories/turma.repository";
import { Turma } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { UpdateTurmaDTO } from "../dto/update-turma.dto";

export class UpdateTurmaUseCase {
    constructor(private readonly repository: TurmaRepository) {}
    async execute(turmaId: number, data: UpdateTurmaDTO): Promise<Either<ConflictError | InternalServerError, Turma>>  {
        const turmaAlreadyExists = await this.repository.findOne(turmaId);

        if (!turmaAlreadyExists) {
           return left(new ConflictError("Turma não existe."));
        }

        const turma = await this.repository.update(turmaId, data);

		if (!turma) {
			return left(new InternalServerError("Erro ao actializar o turma."));
		}

        return right(turma);
    }
}

export const updateTurmaUseCase = new UpdateTurmaUseCase(new TurmaRepository())