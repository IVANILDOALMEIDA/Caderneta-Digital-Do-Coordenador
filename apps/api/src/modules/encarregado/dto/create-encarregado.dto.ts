import { z } from "zod";

export const createEncarregadoBaseSchema = z.object({
	nomeCompleto: z
		.string()
		.trim()
		.min(2, "Nome completo muito curto.")
		.max(150),
	telefone: z.string().trim().min(7, "Telefone inválido.").max(25),
	activo: z.boolean().default(true),
});

export const createEncarregadoSchema = createEncarregadoBaseSchema;

export type CreateEncarregadoDTO = z.infer<typeof createEncarregadoSchema>;
