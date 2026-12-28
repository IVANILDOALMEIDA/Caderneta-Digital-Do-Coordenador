import crypto from "node:crypto";
import argon2 from "argon2";
import type { Utilizador } from "@/shared/infra/database";
import { InvalidCredentialsError } from "@/shared/kernel/errors/defaults";
import { Either, left, right } from "@/shared/kernel/errors/either";
import type { SignInDTO } from "../dto/sign-in.dto";
import { SignInRepository } from "../repositories/sign-in.repository";

interface SignInResponse {
	refreshToken: string;
	sessionId: number;
	user: Omit<Utilizador, "passwordHash">;
}

const DUMMY_ARGON2_HASH =
	"$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHQ$Rdesc4MN8C+CQ6UYNjUK4Q";

export class SignInUseCase {
	constructor(private readonly repository: SignInRepository) {}

	async execute({
		username,
		password,
	}: SignInDTO): Promise<Either<InvalidCredentialsError, SignInResponse>> {
		const user = await this.repository.findUserByUsername(username);
		const passwordHashToCompare = user?.passwordHash ?? DUMMY_ARGON2_HASH;

		const passwordMatch = await argon2
			.verify(passwordHashToCompare, password)
			.catch(() => false);

		console.log({ username, password, user, passwordHashToCompare, passwordMatch });
		

		if (!user || !user.activo || !passwordMatch) {
			return left(new InvalidCredentialsError("Credenciais inválidas."));
		}

		const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias idle
		const rawRefreshToken = crypto.randomBytes(32).toString("base64url");
		const refreshTokenHash = crypto
			.createHash("sha256")
			.update(rawRefreshToken)
			.digest("hex");

		const result = await this.repository.createSession({
			userId: user.id,
			tokenHash: refreshTokenHash,
			expiresAt,
		});

		const { passwordHash: _passwordHash, ...safeUser } = user;

		return right({
			refreshToken: rawRefreshToken,
			sessionId: result.id,
			user: safeUser,
		});
	}
}

export const signInUseCase = new SignInUseCase(new SignInRepository());