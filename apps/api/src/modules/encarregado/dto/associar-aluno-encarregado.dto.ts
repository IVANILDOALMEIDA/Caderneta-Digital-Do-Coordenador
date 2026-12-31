import { z } from "zod";

export const associarAlunoSchema = z.object({
	parentesco: z.string().trim().min(1),
	alunoId: z.coerce.number().int().positive(),
});

export type AssociarAlunoDTO = z.infer<typeof associarAlunoSchema>;
