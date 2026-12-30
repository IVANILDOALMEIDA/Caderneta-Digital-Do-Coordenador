import { TipoMedidaRepository } from "../repositories/tipo-medida.repository";
import { TipoMedida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError, NotFoundError } from "@/shared/kernel/errors/defaults";

export class RestoreTipoMedidaUseCase {
    constructor(private readonly repository: TipoMedidaRepository) {}
    async execute(tipoMedidaId: number): Promise<Either<NotFoundError | ConflictError | InternalServerError, TipoMedida>>  {
        const tipoMedidaAlreadyExists = await this.repository.findOne(tipoMedidaId);
        
        if (!tipoMedidaAlreadyExists) {
            return left(new NotFoundError("Tipo de medida não existe."));
        }

        if (tipoMedidaAlreadyExists.activo) {
            return left(new ConflictError("Já está activo."));
        }

        const tipoMedida = await this.repository.restore(tipoMedidaId);

		if (!tipoMedida) {
			return left(new InternalServerError("Erro ao reativar o tipo de medida."));
		}

        return right(tipoMedida);
    }
}

export const restoreTipoMedidaUseCase = new RestoreTipoMedidaUseCase(new TipoMedidaRepository())