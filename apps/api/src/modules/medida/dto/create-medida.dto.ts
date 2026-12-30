import { z } from "zod";
import { EstadoMedida } from "@/shared/infra/database";

export const createMedidaBaseSchema = z.object({
	ocorrenciaAlunoId: z.coerce.number().int().positive(),
	tipoMedidaId: z.coerce.number().int().positive(),
	descricao: z.string().trim().min(5, "Descrição muito curta.").max(1000),
	dataAplicacao: z.coerce.date(),
	prazo: z.coerce.date().optional().nullable(),
	estado: z.enum(EstadoMedida).default(EstadoMedida.PENDENTE),
});

export const createMedidaSchema = createMedidaBaseSchema.refine(
	(data) => !data.prazo || data.prazo >= data.dataAplicacao,
	{
		path: ["prazo"],
		message: "O prazo não pode ser anterior à data de aplicação.",
	},
);

export type CreateMedidaDTO = z.infer<typeof createMedidaSchema>;
