import z from "zod";

export const createCursoSchema = z.object({
    nome: z.string().min(2),
    activo: z.boolean().default(true),
});

export type CreateCursoDTO = z.infer<typeof createCursoSchema>;