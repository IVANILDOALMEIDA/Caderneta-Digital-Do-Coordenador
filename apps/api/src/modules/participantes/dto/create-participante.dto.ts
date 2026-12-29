import { FuncaoParticipante, TipoParticipante } from "@/shared/infra/database";
import z from "zod";

export const createParticipanteSchema = z.object({
    tipo: z.enum(TipoParticipante),
	nome: z.string().trim().min(2).max(150),
	funcao: z.enum(FuncaoParticipante),
	nota: z.string().trim().max(500).optional(),
	alunoId: z.coerce.number().int().positive().optional(),
});

export type CreateParticipanteDTO = z.infer<typeof createParticipanteSchema>;