import { SignOutRepository } from "../repositories/sign-out.repository";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { AppError } from "@/shared/kernel/errors/defaults";

export class SignOutUseCase {
    constructor(private readonly repository: SignOutRepository) {}

	async execute(sessionId: string): Promise<Either<AppError, void>> {
		await this.repository.revokeSession(sessionId, "TERMINO_SESSAO");
		return right(undefined);
	}
}

export const signOutUseCase = new SignOutUseCase(new SignOutRepository())