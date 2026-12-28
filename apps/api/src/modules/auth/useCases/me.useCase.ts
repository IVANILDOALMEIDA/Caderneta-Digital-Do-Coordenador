import { AccountNotFoundError } from "@/shared/kernel/errors/defaults";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { MeRepository, meRepository } from "../repositories/me.repository";

export class MeUseCase {
    constructor(private readonly repository: MeRepository) {}
    async execute(
		userId: string,
	): Promise<Either<AccountNotFoundError, MeResponse>> {
		const user = await this.repository.findUserById(userId);

		if (!user) {
			return left(new AccountNotFoundError());
		}

		return right(user);
	}
}

export const meUseCase = new MeUseCase(meRepository);