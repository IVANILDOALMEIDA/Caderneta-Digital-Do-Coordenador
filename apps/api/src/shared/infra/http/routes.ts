import type { FastifyInstance } from 'fastify'
import { AuthRoute } from '@/modules/auth/route'
import { ClasseRoute } from '@/modules/classe/route'
import { CursoRoute } from '@/modules/curso/route'
import { TurnoRoute } from '@/modules/turno/route'
import { ParticipanteRoute } from '@/modules/participantes/route'
import { AlunoRoute } from "@/modules/aluno/route";
import { OcorrenciaRoute } from "@/modules/ocorrencia/route";

// seguindo o padrão dos outros módulos:




export async function routes(server: FastifyInstance) {
  server.register(AuthRoute, { prefix: '/auth' })
  server.register(TurnoRoute, { prefix: '/shifts' })
  server.register(CursoRoute, { prefix: '/courses' })
  server.register(ClasseRoute, { prefix: '/classes' })
  server.register(ParticipanteRoute, { prefix: '/ocorrencias/:ocorrenciaId/participantes' })

  server.register(AlunoRoute, { prefix:"/aluno"});
  server.register(OcorrenciaRoute, { prefix: "/ocorrencias" });
}