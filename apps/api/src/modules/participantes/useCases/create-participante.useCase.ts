import { ParticipanteRepository } from "../repositories/participante.repository";
import { Participante } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { CreateParticipanteDTO } from "../dto/create-participante.dto";

export class CreateParticipanteUseCase {
    constructor(private readonly repository: ParticipanteRepository) {}
    async execute(data: CreateParticipanteDTO & { ocorrenciaId: number }& { ocorrenciaId: number }): Promise<Either<ConflictError | InternalServerError, Participante>>  {
        const ocorrenciaAlreadyExists = await this.repository.findOcorrenciaById(data.ocorrenciaId);

        if (!ocorrenciaAlreadyExists) {
           return left(new ConflictError("Ocorrência não existe."));
        }

        const participante = await this.repository.create(data);

		if (!participante) {
			return left(new InternalServerError("Erro ao criar participante."));
		}

        return right(participante);
    }
}

export const createParticipanteUseCase = new CreateParticipanteUseCase(new ParticipanteRepository())