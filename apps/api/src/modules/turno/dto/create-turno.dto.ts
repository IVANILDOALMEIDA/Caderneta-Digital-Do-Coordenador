import z from "zod";

export const createTurnoSchema = z.object({
    nome: z.string().min(2),
    activo: z.boolean().default(true)
});

export type CreateTurnoDTO = z.infer<typeof createTurnoSchema>;