import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { Encarregado } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import {
	InternalServerError,
	NotFoundError,
} from "@/shared/kernel/errors/defaults";
import { UpdateEncarregadoDTO } from "../dto/update-encarregado.dto";

export class UpdateEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}
	async execute(
		encarregadoId: number,
		data: UpdateEncarregadoDTO,
	): Promise<Either<NotFoundError | InternalServerError, Encarregado>> {
		const encarregadoAlreadyExists = await this.repository.findOne(
			encarregadoId,
			true,
		);

		if (!encarregadoAlreadyExists) {
			return left(
				new NotFoundError("Encarregado de educação não encontrado."),
			);
		}

		const encarregado = await this.repository.update(encarregadoId, data);

		if (!encarregado) {
			return left(
				new InternalServerError("Erro ao actializar o encarregado."),
			);
		}

		return right(encarregado);
	}
}

export const updateEncarregadoUseCase = new UpdateEncarregadoUseCase(
	new EncarregadoRepository(),
);
