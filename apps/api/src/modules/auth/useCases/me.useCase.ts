import { AccountNotFoundError } from "@/shared/kernel/errors/defaults";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { MeRepository } from "../repositories/me.repository";
import { Utilizador } from "@/shared/infra/database";

export class MeUseCase {
    constructor(private readonly repository: MeRepository) {}
    async execute(
		userId: number,
	): Promise<Either<AccountNotFoundError, Omit<Utilizador, "passwordHash">>> {
		const user = await this.repository.findUserById(userId);

		if (!user) {
			return left(new AccountNotFoundError());
		}

		return right(user);
	}
}

export const meUseCase = new MeUseCase(new MeRepository());