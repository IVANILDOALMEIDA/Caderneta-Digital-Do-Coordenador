import { MedidaRepository } from "../repositories/medida.repository";
import { Medida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import {
    InternalServerError,
    NotFoundError
} from "@/shared/kernel/errors/defaults";
import { UpdateMedidaDTO } from "../dto/update-medida.dto";

export class UpdateMedidaUseCase {
	constructor(private readonly repository: MedidaRepository) {}
	async execute(
		medidaId: number,
		data: UpdateMedidaDTO & { userId: number },
	): Promise<Either<NotFoundError | InternalServerError, Medida>> {
		const medidaAlreadyExists = await this.repository.findOne(medidaId);

		if (!medidaAlreadyExists) {
			return left(new NotFoundError("Medida não existe."));
		}

		const medida = await this.repository.update(medidaId, data);

		if (!medida) {
			return left(
				new InternalServerError("Erro ao actializar o medida."),
			);
		}

		return right(medida);
	}
}

export const updateMedidaUseCase = new UpdateMedidaUseCase(
	new MedidaRepository(),
);
