import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";
import z from "zod";

export const baseEncarregadoParamSchema = z.object({
	id: z.coerce.number(),
});

export const encarregadoAlunoParamSchema = baseEncarregadoParamSchema.extend({
	alunoId: z.coerce.number(),
});

export const listEncarregadoParamsSchema = paginationParamsSchema.extend({
	activo: z.coerce.boolean().optional(),
	search: z.coerce.string().optional(),
});

export type BaseEncarregadoParamDTO = z.infer<
	typeof baseEncarregadoParamSchema
>;

export type EncarregadoAlunoParamDTO = z.infer<
	typeof encarregadoAlunoParamSchema
>;
export type ListEncarregadoParamsDTO = z.infer<
	typeof listEncarregadoParamsSchema
>;
