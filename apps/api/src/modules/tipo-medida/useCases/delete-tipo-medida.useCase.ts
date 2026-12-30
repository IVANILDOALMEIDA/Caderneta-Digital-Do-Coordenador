import { TipoMedidaRepository } from "../repositories/tipo-medida.repository";
import { TipoMedida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { NotFoundError, InternalServerError } from "@/shared/kernel/errors/defaults";

export class DeleteTipoMedidaUseCase {
    constructor(private readonly repository: TipoMedidaRepository) {}
    async execute(tipoMedidaId: number): Promise<Either<NotFoundError | InternalServerError, TipoMedida>>  {
        const tipoMedidaAlreadyExists = await this.repository.findOne(tipoMedidaId);
        
        if (!tipoMedidaAlreadyExists) {
             return left(new NotFoundError("Tipo de medida não existe."));
        }
        
        const tipoMedida = await this.repository.softDelete(tipoMedidaId);

		if (!tipoMedida) {
			return left(new InternalServerError("Erro ao apagar tipo de medida."));
		}

        return right(tipoMedida);
    }
}

export const deleteTipoMedidaUseCase = new DeleteTipoMedidaUseCase(new TipoMedidaRepository())