import { TipoMedidaRepository } from "../repositories/tipo-medida.repository";
import { TipoMedida } from "@/shared/infra/database";
import { Either, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";

interface FindAllTipoMedidaInput extends PaginationParams {
    path: string;
}

export class FindAllTipoMedidaUseCase {
    constructor(private readonly repository: TipoMedidaRepository) {}
    async execute(input: FindAllTipoMedidaInput): Promise<Either<AppError, Pagination<TipoMedida>>> {
        const result = await this.repository.findAll(input);
        return right(result)
    }
}

export const findAllTipoMedidaUseCase = new FindAllTipoMedidaUseCase(new TipoMedidaRepository())