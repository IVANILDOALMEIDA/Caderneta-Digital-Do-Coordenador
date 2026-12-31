import z from "zod";

export const baseTurmaParamSchema = z.object({
	id: z.coerce.number(),
});

export type BaseTurmaParamDTO = z.infer<typeof baseTurmaParamSchema>;
