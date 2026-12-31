import z from "zod";
import { createEncarregadoSchema } from "./create-encarregado.dto";

export const updateEncarregadoSchema = createEncarregadoSchema
	.partial()
	.refine(
		(data) => Object.values(data).some((value) => value !== undefined),
		{
			message: "Deve informar pelo menos um campo para actualizar.",
		},
	);

export type UpdateEncarregadoDTO = z.infer<typeof updateEncarregadoSchema>;
