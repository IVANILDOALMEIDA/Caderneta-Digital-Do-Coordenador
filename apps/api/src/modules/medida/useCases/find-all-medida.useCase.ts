import { MedidaRepository } from "../repositories/medida.repository";
import { EstadoMedida, Medida } from "@/shared/infra/database";
import { Either, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";
import {
	Pagination,
	PaginationParams,
} from "@/shared/kernel/types/pagination.type";

interface FindAllMedidaInput extends PaginationParams {
	path: string;
	estado?: EstadoMedida;
	tipoMedidaId?: number;
	ocorrenciaId?: number;
	alunoId?: number;
	atrasada?: boolean;
	pendenteOuAtrasada?: boolean;
}

export class FindAllMedidaUseCase {
	constructor(private readonly repository: MedidaRepository) {}
	async execute(
		input: FindAllMedidaInput,
	): Promise<Either<AppError, Pagination<Medida>>> {
		const result = await this.repository.findAll(input);
		return right(result);
	}
}

export const findAllMedidaUseCase = new FindAllMedidaUseCase(
	new MedidaRepository(),
);
