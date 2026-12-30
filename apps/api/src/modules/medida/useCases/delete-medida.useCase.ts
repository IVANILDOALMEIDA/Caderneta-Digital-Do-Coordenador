import { MedidaRepository } from "../repositories/medida.repository";
import { Medida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class DeleteMedidaUseCase {
	constructor(private readonly repository: MedidaRepository) {}
	async execute(
		medidaId: number,
	): Promise<Either<InternalServerError, Medida>> {
		const medida = await this.repository.delete(medidaId);

		if (!medida) {
			return left(new InternalServerError("Erro ao apagar medida."));
		}

		return right(medida);
	}
}

export const deleteMedidaUseCase = new DeleteMedidaUseCase(
	new MedidaRepository(),
);
