import { TurnoRepository } from "../repositories/turno.repository";
import { Turno } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { CreateTurnoDTO } from "../dto/create-turno.dto";

export class CreateTurnoUseCase {
    constructor(private readonly repository: TurnoRepository) {}
    async execute(data: CreateTurnoDTO): Promise<Either<ConflictError | InternalServerError, Turno>>  {
        const turnoAlreadyExists = await this.repository.findByName(data.nome);

        if (turnoAlreadyExists) {
           return left(new ConflictError("Turno já existe."));
        }

        const turno = await this.repository.create(data);

		if (!turno) {
			return left(new InternalServerError("Erro ao criar turno."));
		}

        return right(turno);
    }
}

export const createTurnoUseCase = new CreateTurnoUseCase(new TurnoRepository())