import z from "zod";

export const baseCursoParamSchema = z.object({
	id: z.coerce.number(),
});

export type BaseCursoParamDTO = z.infer<typeof baseCursoParamSchema>;
