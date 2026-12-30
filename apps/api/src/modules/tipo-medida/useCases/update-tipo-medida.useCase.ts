import { TipoMedidaRepository } from "../repositories/tipo-medida.repository";
import { TipoMedida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { NotFoundError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { UpdateTipoMedidaDTO } from "../dto/update-tipo-medida.dto";

export class UpdateTipoMedidaUseCase {
    constructor(private readonly repository: TipoMedidaRepository) {}
    async execute(tipoMedidaId: number, data: UpdateTipoMedidaDTO): Promise<Either<NotFoundError | InternalServerError, TipoMedida>>  {
        const tipoMedidaAlreadyExists = await this.repository.findOne(tipoMedidaId);

        if (!tipoMedidaAlreadyExists) {
            return left(new NotFoundError("Tipo de medida não existe."));
        }

        const tipoMedida = await this.repository.update(tipoMedidaId, data);

		if (!tipoMedida) {
			return left(new InternalServerError("Erro ao actializar o tipo de medida."));
		}

        return right(tipoMedida);
    }
}

export const updateTipoMedidaUseCase = new UpdateTipoMedidaUseCase(new TipoMedidaRepository())