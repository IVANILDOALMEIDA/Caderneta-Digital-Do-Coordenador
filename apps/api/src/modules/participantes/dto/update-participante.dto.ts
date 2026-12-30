import z from "zod";
import { createParticipanteSchema } from "./create-participante.dto";

export const updateParticipanteSchema = createParticipanteSchema
	.omit({
		alunoId: true,
	})
	.partial()
	.refine(
		(data) => Object.values(data).some((value) => value !== undefined),
		{
			message: "Deve informar pelo menos um campo para actualizar.",
		},
	);

export type UpdateParticipanteDTO = z.infer<typeof updateParticipanteSchema>;
