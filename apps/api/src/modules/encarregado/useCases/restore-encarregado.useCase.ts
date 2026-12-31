import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { Encarregado } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class RestoreEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}
	async execute(
		encarregadoId: number,
	): Promise<Either<InternalServerError, Encarregado>> {
		const encarregado = await this.repository.restore(encarregadoId);

		if (!encarregado) {
			return left(
				new InternalServerError("Erro ao reativar o encarregado."),
			);
		}

		return right(encarregado);
	}
}

export const restoreEncarregadoUseCase = new RestoreEncarregadoUseCase(
	new EncarregadoRepository(),
);
