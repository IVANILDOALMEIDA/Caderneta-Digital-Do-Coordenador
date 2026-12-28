import { TurnoRepository } from "../repositories/turno.repository";
import { Turno } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { UpdateTurnoDTO } from "../dto/update-turno.dto";

export class UpdateTurnoUseCase {
    constructor(private readonly repository: TurnoRepository) {}
    async execute(turnoId: number, data: UpdateTurnoDTO): Promise<Either<ConflictError | InternalServerError, Turno>>  {
        const turnoAlreadyExists = await this.repository.findOne(turnoId);

        if (!turnoAlreadyExists) {
           return left(new ConflictError("Turno não existe."));
        }

        const turno = await this.repository.update(turnoId, data);

		if (!turno) {
			return left(new InternalServerError("Erro ao actializar o turno."));
		}

        return right(turno);
    }
}

export const updateTurnoUseCase = new UpdateTurnoUseCase(new TurnoRepository())