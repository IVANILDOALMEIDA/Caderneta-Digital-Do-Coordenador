import type { FastifyInstance } from 'fastify'
import { AuthRoute } from '../../../modules/auth/route'
import { TurnoRoute } from '../../../modules/turno/route'
import { CursoRoute } from '../../../modules/curso/route'
import { ClasseRoute } from '../../../modules/classe/route'

export async function routes(server: FastifyInstance) {
  server.register(AuthRoute, { prefix: '/auth' })
  server.register(TurnoRoute, { prefix: '/shifts' })
  server.register(CursoRoute, { prefix: '/courses' })
  server.register(ClasseRoute, { prefix: '/classes' })
}