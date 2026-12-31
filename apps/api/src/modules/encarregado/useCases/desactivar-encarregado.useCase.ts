import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { Encarregado } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import {
	ConflictError,
	InternalServerError,
	NotFoundError,
} from "@/shared/kernel/errors/defaults";

export class DesactivarEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}
	async execute(
		encarregadoId: number,
	): Promise<
		Either<NotFoundError | ConflictError | InternalServerError, Encarregado>
	> {
		const encarregadoAlreadyExists = await this.repository.findOne(
			encarregadoId,
			true,
		);

		if (!encarregadoAlreadyExists) {
			return left(
				new NotFoundError("Encarregado de educação não encontrado."),
			);
		}

		if (encarregadoAlreadyExists.activo) {
			return left(
				new ConflictError(
					"Encarregado de educação já se encontra inactivo.",
				),
			);
		}

		const encarregado = await this.repository.update(encarregadoId, {
			activo: false,
		});

		if (!encarregado) {
			return left(
				new InternalServerError("Erro ao desactivar encarregado."),
			);
		}

		return right(encarregado);
	}
}

export const desactivarEncarregadoUseCase = new DesactivarEncarregadoUseCase(
	new EncarregadoRepository(),
);
