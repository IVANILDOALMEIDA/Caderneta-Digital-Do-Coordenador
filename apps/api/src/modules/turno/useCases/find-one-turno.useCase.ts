import { TurnoRepository } from "../repositories/turno.repository";
import { Turno } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError } from "@/shared/kernel/errors/defaults";

export class FindOneTurnoUseCase {
    constructor(private readonly repository: TurnoRepository) {}
    async execute(turnoId: number): Promise<Either<ConflictError, Turno>>  {
        const turno = await this.repository.findOne(turnoId);

        if (!turno) {
           return left(new ConflictError("Turno não existe."));
        }

        return right(turno);
    }
}

export const findOneTurnoUseCase = new FindOneTurnoUseCase(new TurnoRepository())