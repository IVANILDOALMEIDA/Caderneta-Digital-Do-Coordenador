import { EstadoMedida } from "@/shared/infra/database";
import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";
import z from "zod";

export const baseMedidaParamSchema = z.object({
	id: z.coerce.number(),
});

export const medidaParamSchema = paginationParamsSchema.extend({
	estado: z.enum(EstadoMedida).optional(),
});

export type MedidaParamDTO = z.infer<typeof medidaParamSchema>;
export type BaseMedidaParamDTO = z.infer<typeof baseMedidaParamSchema>;
