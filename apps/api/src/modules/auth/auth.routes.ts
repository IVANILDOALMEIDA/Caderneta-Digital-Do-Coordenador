import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../shared/infra/http/middlewares/authenticate'
import { login, me } from './auth.controller'

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', login)
  app.get('/me', { onRequest: [authenticate] }, me)
}