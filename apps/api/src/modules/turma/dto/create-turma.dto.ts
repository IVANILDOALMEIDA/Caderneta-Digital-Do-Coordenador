import z from "zod";

export const createTurmaSchema = z.object({
    designacao: z.string().min(2),
    activo: z.boolean().default(true),
    anoLectivo: z.string().min(2),
    
    turnoId: z.coerce.number(),
    cursoId: z.coerce.number(),
    classeId: z.coerce.number(),
});

export type CreateTurmaDTO = z.infer<typeof createTurmaSchema>;