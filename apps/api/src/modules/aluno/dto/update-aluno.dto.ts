import { z } from "zod";
import { createAlunoSchema } from "./create-aluno.dto";

// Todos os campos são opcionais, mas tem de vir pelo menos um
export const updateAlunoSchema = createAlunoSchema
	.partial()
	.refine(
		(dados) => Object.keys(dados).length > 0,
		"Indique pelo menos um campo a alterar.",
	);

export type UpdateAlunoDTO = z.infer<typeof updateAlunoSchema>;


