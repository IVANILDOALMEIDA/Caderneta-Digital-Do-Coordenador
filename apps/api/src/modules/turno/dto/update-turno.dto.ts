import z from "zod";

export const updateTurnoSchema = z.object({
    nome: z.string().min(2),
    activo: z.boolean().default(true)
});

export type UpdateTurnoDTO = z.infer<typeof updateTurnoSchema>;