import z from "zod";

export const baseTipoMedidaParamSchema = z.object({
    id: z.coerce.number()
});

export type BaseTipoMedidaParamDTO = z.infer<typeof baseTipoMedidaParamSchema>