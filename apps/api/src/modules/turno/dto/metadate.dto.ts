import z from "zod";

export const baseTurnoParamSchema = z.object({
    id: z.coerce.number()
});

export type BaseTurnoParamDTO = z.infer<typeof baseTurnoParamSchema>