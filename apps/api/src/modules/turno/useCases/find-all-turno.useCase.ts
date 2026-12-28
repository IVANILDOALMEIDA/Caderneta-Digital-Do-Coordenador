import { TurnoRepository } from "../repositories/turno.repository";
import { Turno } from "@/shared/infra/database";
import { Either, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";

interface FindAllTurnoInput extends PaginationParams {
    path: string;
}

export class FindAllTurnoUseCase {
    constructor(private readonly repository: TurnoRepository) {}
    async execute(input: FindAllTurnoInput): Promise<Either<AppError, Pagination<Turno>>> {
        const result = await this.repository.findAll(input);
        return right(result)
    }
}

export const findAllTurnoUseCase = new FindAllTurnoUseCase(new TurnoRepository())