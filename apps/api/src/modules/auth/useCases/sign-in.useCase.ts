import argon2 from "argon2";
import { Either, left, right } from "@/shared/kernel/errors/either";
interface SignInResponse {

}

export class SignInUseCase {
    constructor(private readonly repository: SignInRepository) {}
    async execute({ username, password }: SignInDTO): Promise<Either<InvalidCredentialsError, SignInResponse>> {
        const user = await this.repository.findUserByUsername(username);

        const dummyHash =
			"$argon2id$v=19$m=19456,t=2,p=1$DUMMY_SALT_STRING_FOR_TIMING_ATTACK_PROTECTION$DUMMY_HASH";
		const passwordHashToCompare = user ? user.passwordHash : dummyHash;

		const passwordMatch = await argon2
			.verify(passwordHashToCompare, password)
			.catch(() => false);

		if (
			!user ||
			!passwordMatch ||
			!user.active
		) {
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

        return rigth({
            refreshToken: rawRefreshToken,
            sessionId: result.id,
            user: {
                id: user.id,
                name: user.name,
            }

        })
    }
}