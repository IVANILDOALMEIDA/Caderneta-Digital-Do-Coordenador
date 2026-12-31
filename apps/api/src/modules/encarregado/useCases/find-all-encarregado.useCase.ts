import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { Encarregado } from "@/shared/infra/database";
import { Either, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";
import {
	Pagination,
	PaginationParams,
} from "@/shared/kernel/types/pagination.type";

interface FindAllEncarregadoInput extends PaginationParams {
	path: string;
	activo?: boolean;
	search?: string;
}

export class FindAllEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}
	async execute(
		input: FindAllEncarregadoInput,
	): Promise<Either<AppError, Pagination<Encarregado>>> {
		const result = await this.repository.findAll(input);
		return right(result);
	}
}

export const findAllEncarregadoUseCase = new FindAllEncarregadoUseCase(
	new EncarregadoRepository(),
);
