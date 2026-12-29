import { ParticipanteRepository } from "../repositories/participante.repository";
import { Participante } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { UpdateParticipanteDTO } from "../dto/update-participante.dto";

export class UpdateParticipanteUseCase {
    constructor(private readonly repository: ParticipanteRepository) {}
    async execute(participanteId: number, ocorrenciaId: number, data: UpdateParticipanteDTO): Promise<Either<ConflictError | InternalServerError, Participante>>  {
        const participanteAlreadyExists = await this.repository.findOne(participanteId);

        if (!participanteAlreadyExists) {
           return left(new ConflictError("Participante não existe."));
        }

        const participante = await this.repository.update(participanteId, ocorrenciaId, data);

		if (!participante) {
			return left(new InternalServerError("Erro ao actializar o participante."));
		}

        return right(participante);
    }
}

export const updateParticipanteUseCase = new UpdateParticipanteUseCase(new ParticipanteRepository())