import { TurnoRepository } from "../repositories/turno.repository";
import { Turno } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class RestoreTurnoUseCase {
    constructor(private readonly repository: TurnoRepository) {}
    async execute(turnoId: number): Promise<Either<InternalServerError, Turno>>  {
        const turno = await this.repository.restore(turnoId);

		if (!turno) {
			return left(new InternalServerError("Erro ao reativar o turno."));
		}

        return right(turno);
    }
}

export const restoreTurnoUseCase = new RestoreTurnoUseCase(new TurnoRepository())