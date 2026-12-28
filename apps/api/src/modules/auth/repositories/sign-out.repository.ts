import { db, MotivoRevogacao } from "@/shared/infra/database"

export class SignOutRepository {
    async revokeSession(sessionId: number, rasao: MotivoRevogacao) {
		await db.sessao.updateMany({
			where: {
				id: sessionId,
				revogadaEm: null,
			},
			data: {
				revogadaEm: new Date(),
				motivoRevogacao: rasao,
			},
		});
	}
}