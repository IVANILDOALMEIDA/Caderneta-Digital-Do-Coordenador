import { ParticipanteRepository } from "../repositories/participante.repository";
import { Participante } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class DeleteParticipanteUseCase {
	constructor(private readonly repository: ParticipanteRepository) {}
	async execute(
		participanteId: number,
		ocorrenciaId: number,
	): Promise<Either<InternalServerError, Participante>> {
		const participante = await this.repository.delete(
			participanteId,
			ocorrenciaId,
		);

		if (!participante) {
			return left(
				new InternalServerError("Erro ao apagar participante."),
			);
		}

		return right(participante);
	}
}

export const deleteParticipanteUseCase = new DeleteParticipanteUseCase(
	new ParticipanteRepository(),
);
