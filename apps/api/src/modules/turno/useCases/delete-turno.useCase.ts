import { TurnoRepository } from "../repositories/turno.repository";
import { Turno } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class DeleteTurnoUseCase {
    constructor(private readonly repository: TurnoRepository) {}
    async execute(turnoId: number): Promise<Either<InternalServerError, Turno>>  {
        const turno = await this.repository.softDelete(turnoId);

		if (!turno) {
			return left(new InternalServerError("Erro ao apagar turno."));
		}

        return right(turno);
    }
}

export const deleteTurnoUseCase = new DeleteTurnoUseCase(new TurnoRepository())