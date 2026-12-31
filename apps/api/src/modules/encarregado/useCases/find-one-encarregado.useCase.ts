import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { Encarregado } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { NotFoundError } from "@/shared/kernel/errors/defaults";

export class FindOneEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}
	async execute(
		encarregadoId: number,
	): Promise<Either<NotFoundError, Encarregado>> {
		const encarregado = await this.repository.findOne(encarregadoId);

		if (!encarregado) {
			return left(
				new NotFoundError("Encarregado de educação não encontrado."),
			);
		}

		return right(encarregado);
	}
}

export const findOneEncarregadoUseCase = new FindOneEncarregadoUseCase(
	new EncarregadoRepository(),
);
