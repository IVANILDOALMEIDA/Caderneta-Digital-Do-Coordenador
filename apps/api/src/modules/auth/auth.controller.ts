import type { FastifyReply, FastifyRequest } from 'fastify'
import { env } from '../../shared/infra/config/env.config'
import { loginSchema } from './auth.schema'
import { findProfile, validateCredentials } from './auth.service'
import '@fastify/jwt'


export async function login(request: FastifyRequest, reply: FastifyReply) {
  const body = loginSchema.safeParse(request.body)

  if (!body.success) {
    return reply.status(400).send({ message: 'Nome ou palavra-passe em falta ou inválidos' })
  }

  const user = await validateCredentials(body.data)

  if (!user) {
    return reply.status(401).send({ message: 'Nome ou palavra-passe incorrectos' })
  }

  // A verificar... Melhor trocar o ID para string UUID....
  const token = await reply.jwtSign({ sub: String(user.id) }, { expiresIn: env.JWT_EXPIRES_IN })

  return reply.send({ token, user })
}

export async function me(request: FastifyRequest, reply: FastifyReply) {
  const user = await findProfile(request.user.sub)

  if (!user) {
    return reply.status(404).send({ message: 'Utilizador não encontrado' })
  }

  return reply.send({ user })
}