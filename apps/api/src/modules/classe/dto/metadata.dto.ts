import z from "zod";

export const baseClasseParamSchema = z.object({
	id: z.coerce.number(),
});

export type BaseClasseParamDTO = z.infer<typeof baseClasseParamSchema>;
