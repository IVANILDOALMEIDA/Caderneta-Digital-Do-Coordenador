import { TipoMedidaRepository } from "../repositories/tipo-medida.repository";
import { TipoMedida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { NotFoundError } from "@/shared/kernel/errors/defaults";

export class FindOneTipoMedidaUseCase {
    constructor(private readonly repository: TipoMedidaRepository) {}
    async execute(tipomedidaId: number): Promise<Either<NotFoundError, TipoMedida>>  {
        const tipomedida = await this.repository.findOne(tipomedidaId);

        if (!tipomedida) {
            return left(new NotFoundError("Tipo de medida não existe."));
        }

        return right(tipomedida);
    }
}

export const findOneTipoMedidaUseCase = new FindOneTipoMedidaUseCase(new TipoMedidaRepository())