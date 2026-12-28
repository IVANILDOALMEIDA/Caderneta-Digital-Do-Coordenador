import { TurnoRepository } from "../repositories/turno.repository";
import { Turno } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";

export class FindAllTurnoUseCase {
    constructor(private readonly repository: TurnoRepository) {}
    async execute(): Promise<Either<AppError, Turno[]>>  {
        const turno = await this.repository.findAll();
        return right(turno ?? []);
    }
}

export const findAllTurnoUseCase = new FindAllTurnoUseCase(new TurnoRepository())