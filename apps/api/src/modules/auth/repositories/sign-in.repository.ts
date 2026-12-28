import { db } from "@/shared/infra/database"

export class SignInRepository {
     async findUserByUsername(username: string) {
        return await db.utilizador.findUnique({ where: { identificador: username } })
    }

    async createSession(data: {userId:number,
			tokenHash: string,
			expiresAt: Date, }) {
        return await db.sessao.create({
            data: {
                tokenHash: data.tokenHash,
                expiraEm: data.expiresAt,
                utilizador: {
                    connect: {
                        id: data.userId
                    }
                }
            }
        })
    }
}