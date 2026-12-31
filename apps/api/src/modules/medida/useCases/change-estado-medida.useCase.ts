import { MedidaRepository } from "../repositories/medida.repository";
import { Medida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import {
	InternalServerError,
	NotFoundError,
} from "@/shared/kernel/errors/defaults";
import { ChangeEstadoMedidaDTO } from "../dto/change-medida.dto";

export class ChangeEstadoMedidaUseCase {
	constructor(private readonly repository: MedidaRepository) {}
	async execute(
		medidaId: number,
		data: ChangeEstadoMedidaDTO & {
			userId: number;
		},
	): Promise<Either<NotFoundError | InternalServerError, Medida>> {
		const medidaAlreadyExists = await this.repository.findOne(medidaId);

		if (!medidaAlreadyExists) {
			return left(new NotFoundError("Medida não existe."));
		}
		const medida = await this.repository.changeEstado(
			medidaId,
			medidaAlreadyExists.estado,
			data.estadoNovo,
			data.userId,
			data.nota,
		);

		if (!medida) {
			return left(new InternalServerError("Erro ao reativar o medida."));
		}

		return right(medida);
	}
}

export const restoreMedidaUseCase = new ChangeEstadoMedidaUseCase(
	new MedidaRepository(),
);
