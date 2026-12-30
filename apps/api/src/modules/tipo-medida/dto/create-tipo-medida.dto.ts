import z from "zod";

export const createTipoMedidaSchema = z.object({
    nome: z.string().min(2),
    activo: z.boolean().default(true)
});

export type CreateTipoMedidaDTO = z.infer<typeof createTipoMedidaSchema>;