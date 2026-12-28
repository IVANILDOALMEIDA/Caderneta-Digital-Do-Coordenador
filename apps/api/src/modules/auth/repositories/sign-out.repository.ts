import { db, MotivoRevogacao } from "@/shared/infra/database"

export class SignOutRepository {
    async revokeSession(sessionId: number, rasao: MotivoRevogacao) {
        await db.sessao.update({
            where: { id: sessionId },
            data: {
                revogadaEm: new Date(),
                motivoRevogacao: rasao
            }
        })
    }
}