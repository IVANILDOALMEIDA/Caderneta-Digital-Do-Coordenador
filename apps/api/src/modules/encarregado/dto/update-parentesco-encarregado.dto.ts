import { z } from "zod";

export const updateParentescoEncarregadoSchema = z.object({
	parentesco: z.string().trim().min(1),
	alunoId: z.coerce.number().int().positive(),
});

export type UpdateParentescoEncarregadoDTO = z.infer<
	typeof updateParentescoEncarregadoSchema
>;
