import z from "zod";
import { createTipoMedidaSchema } from "./create-tipo-medida.dto";

export const updateTipoMedidaSchema = createTipoMedidaSchema;

export type UpdateTipoMedidaDTO = z.infer<typeof updateTipoMedidaSchema>;
