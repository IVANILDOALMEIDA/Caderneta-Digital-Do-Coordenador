import { z } from "zod";
import { EstadoMedida } from "@/shared/infra/database";

export const changeEstadoMedidaSchema = z.object({
	estadoNovo: z.enum(EstadoMedida),
	nota: z.string().optional(),
});

export type ChangeEstadoMedidaDTO = z.infer<typeof changeEstadoMedidaSchema>;
