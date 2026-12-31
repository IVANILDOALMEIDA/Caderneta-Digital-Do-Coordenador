import { TipoParticipante } from "@/shared/infra/database";
import { paginationParamsSchema } from "@/shared/kernel/types/pagination.type";
import z from "zod";

export const baseParticipanteParamSchema = z.object({
	ocorrenciaId: z.coerce.number().int().positive(),
});

export const participanteByIdParamsSchema = baseParticipanteParamSchema.extend({
	id: z.coerce.number().int().positive(),
});

export const listParticipantesQuerySchema = paginationParamsSchema.extend({
	tipo: z.enum(TipoParticipante).optional(),
});

export type BaseParticipanteParamDTO = z.infer<
	typeof baseParticipanteParamSchema
>;
export type ParticipanteByIdParams = z.infer<
	typeof participanteByIdParamsSchema
>;
export type ListParticipantesQuery = z.infer<
	typeof listParticipantesQuerySchema
>;
