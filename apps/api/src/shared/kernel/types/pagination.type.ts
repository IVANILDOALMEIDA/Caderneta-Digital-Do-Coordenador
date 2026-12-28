import { z } from "zod";

export const paginationMetaSchema = z.object({
	currentPage: z.number(),
	from: z.number(),
	lastPage: z.number(),
	path: z.string(),
	perPage: z.number(),
	to: z.number(),
	total: z.number(),
});

export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export interface Pagination<TData> {
	data: TData[];
	meta: PaginationMeta;
}

export const paginationParamsSchema = z.object({
	page: z.coerce.number().positive().optional(),
	limit: z.coerce.number().positive().optional(),
});

export type PaginationParams = z.infer<typeof paginationParamsSchema>;
