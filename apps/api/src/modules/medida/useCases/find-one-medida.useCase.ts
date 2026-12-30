import { MedidaRepository } from "../repositories/medida.repository";
import { Medida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { NotFoundError } from "@/shared/kernel/errors/defaults";

export class FindOneMedidaUseCase {
	constructor(private readonly repository: MedidaRepository) {}
	async execute(medidaId: number): Promise<Either<NotFoundError, Medida>> {
		const medida = await this.repository.findOne(medidaId);

		if (!medida) {
			return left(new NotFoundError("Medida não encontrada."));
		}

		return right(medida);
	}
}

export const findOneMedidaUseCase = new FindOneMedidaUseCase(
	new MedidaRepository(),
);
