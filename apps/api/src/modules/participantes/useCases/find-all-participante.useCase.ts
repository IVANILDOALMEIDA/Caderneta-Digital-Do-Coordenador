import { ParticipanteRepository } from "../repositories/participante.repository";
import { Participante } from "@/shared/infra/database";
import { Either, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";

interface FindAllParticipanteInput extends PaginationParams {
    path: string;
    ocorrenciaId: number;
}

export class FindAllParticipanteUseCase {
    constructor(private readonly repository: ParticipanteRepository) {}
    async execute(input: FindAllParticipanteInput): Promise<Either<AppError, Pagination<Participante>>> {
        const result = await this.repository.findAll(input);
        return right(result)
    }
}

export const findAllParticipanteUseCase = new FindAllParticipanteUseCase(new ParticipanteRepository())