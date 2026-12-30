import { TipoMedidaRepository } from "../repositories/tipo-medida.repository";
import { TipoMedida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { CreateTipoMedidaDTO } from "../dto/create-tipo-medida.dto";

export class CreateTipoMedidaUseCase {
    constructor(private readonly repository: TipoMedidaRepository) {}
    async execute(data: CreateTipoMedidaDTO): Promise<Either<ConflictError | InternalServerError, TipoMedida>>  {
        const tipoMedidaAlreadyExists = await this.repository.findByName(data.nome);

        if (tipoMedidaAlreadyExists) {
           return left(new ConflictError("Tipo de medida já existe."));
        }

        const tipoMedida = await this.repository.create(data);

		if (!tipoMedida) {
			return left(new InternalServerError("Erro ao criar tipo de medida."));
		}

        return right(tipoMedida);
    }
}

export const createTipoMedidaUseCase = new CreateTipoMedidaUseCase(new TipoMedidaRepository())