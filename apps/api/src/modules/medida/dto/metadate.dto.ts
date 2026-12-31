import { EstadoMedida } from "@/shared/infra/database";
import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";
import z from "zod";

export const baseMedidaParamSchema = z.object({
	id: z.coerce.number(),
});

export const listMedidasSchema = paginationParamsSchema.extend({
	estado: z.enum(EstadoMedida).optional(),
	tipoMedidaId: z.coerce.number().int().positive().optional(),
	ocorrenciaId: z.coerce.number().int().positive().optional(),
	alunoId: z.coerce.number().int().positive().optional(),
	atrasada: z.coerce.boolean().optional(),
	pendenteOuAtrasada: z.coerce.boolean().optional(),
});

export type ListMedidaParamDTO = z.infer<typeof listMedidasSchema>;
export type BaseMedidaParamDTO = z.infer<typeof baseMedidaParamSchema>;
