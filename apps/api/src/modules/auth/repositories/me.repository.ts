import { db } from "@/shared/infra/database";

export class MeRepository {
	async findUserById(userId: number) {
		return await db.utilizador.findUnique({
			where: { id: userId },
			omit: { passwordHash: true },
		});
	}
}
