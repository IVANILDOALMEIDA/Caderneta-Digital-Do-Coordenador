import z from "zod";

export const createClasseSchema = z.object({
    designacao: z.string().min(2),
    activo: z.boolean().default(true),
});

export type CreateClasseDTO = z.infer<typeof createClasseSchema>;