import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { Encarregado } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import {
	ConflictError,
	InternalServerError,
} from "@/shared/kernel/errors/defaults";
import { CreateEncarregadoDTO } from "../dto/create-encarregado.dto";

export class CreateEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}
	async execute(
		data: CreateEncarregadoDTO,
	): Promise<Either<ConflictError | InternalServerError, Encarregado>> {
		const encarregado = await this.repository.create(data);

		if (!encarregado) {
			return left(new InternalServerError("Erro ao criar encarregado."));
		}

		return right(encarregado);
	}
}

export const createEncarregadoUseCase = new CreateEncarregadoUseCase(
	new EncarregadoRepository(),
);
