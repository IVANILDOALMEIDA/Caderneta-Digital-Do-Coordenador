import type { FastifyInstance } from "fastify";
import { AuthRoute } from "@/modules/auth/route";
import { ClasseRoute } from "@/modules/classe/route";
import { CursoRoute } from "@/modules/curso/route";
import { TurnoRoute } from "@/modules/turno/route";
import { ParticipanteRoute } from "@/modules/participantes/route";
import { TipoMedidaRoute } from "@/modules/tipo-medida/route";
import { MedidaRoute } from "@/modules/medida/route";

export async function routes(server: FastifyInstance) {
	server.register(AuthRoute, { prefix: "/auth" });
	server.register(TurnoRoute, { prefix: "/shifts" });
	server.register(CursoRoute, { prefix: "/courses" });
	server.register(ClasseRoute, { prefix: "/classes" });
	server.register(TipoMedidaRoute, { prefix: "/tipo-medidas" });
	server.register(MedidaRoute, { prefix: "/medidas" });
	server.register(ParticipanteRoute, {
		prefix: "/ocorrencias/:ocorrenciaId/participantes",
	});
}
