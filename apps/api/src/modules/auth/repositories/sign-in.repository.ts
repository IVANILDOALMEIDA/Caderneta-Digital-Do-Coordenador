import { db } from "@/shared/infra/database";

export interface CreateSessionInput {
	userId: number;
	tokenHash: string;
	expiresAt: Date;
}

export class SignInRepository {
	async findUserByUsername(username: string) {
		return db.utilizador.findUnique({
			where: { identificador: username },
		});
	}

	async createSession({ userId, tokenHash, expiresAt }: CreateSessionInput) {
		return db.sessao.create({
			data: {
				tokenHash,
				expiraEm: expiresAt,
				utilizadorId: userId,
			},
		});
	}
}