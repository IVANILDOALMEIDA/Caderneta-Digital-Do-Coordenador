import bcrypt from 'bcryptjs'
import { db } from '../../shared/infra/database'
import type { LoginInput } from './auth.schema'

// Comparado quando o nome não existe, para o tempo de resposta ser semelhante
const DUMMY_HASH = bcrypt.hashSync('password-inexistente', 10)

export async function validateCredentials({ name, password }: LoginInput) {
  const user = await db.utilizador.findFirst({ where: { nome:name } })
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)

  if (!user || !matches) return null

  return { id: user.id, name: user.nome }
}

export function findProfile(id: number) {
  return db.utilizador.findUnique({
    where: { id },
    select: { id: true, nome: true },
  })
}