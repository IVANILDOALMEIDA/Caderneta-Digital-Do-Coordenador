import { ParticipanteRepository } from "../repositories/participante.repository";
import { Participante } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError } from "@/shared/kernel/errors/defaults";

export class FindOneParticipanteUseCase {
    constructor(private readonly repository: ParticipanteRepository) {}
    async execute(participanteId: number): Promise<Either<ConflictError, Participante>>  {
        const participante = await this.repository.findOne(participanteId);

        if (!participante) {
           return left(new ConflictError("Participante não existe."));
        }

        return right(participante);
    }
}

export const findOneParticipanteUseCase = new FindOneParticipanteUseCase(new ParticipanteRepository())