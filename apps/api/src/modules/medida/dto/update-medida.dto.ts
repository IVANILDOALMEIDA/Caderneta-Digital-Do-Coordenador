import { z } from "zod";
import { createMedidaBaseSchema } from "./create-medida.dto";

export const updateMedidaSchema = createMedidaBaseSchema
	.omit({
		tipoMedidaId: true,
		ocorrenciaAlunoId: true,
		estado: true,
	})
	.partial()
	.refine(
		(data) => Object.values(data).some((value) => value !== undefined),
		{
			message: "Deve informar pelo menos um campo para actualizar.",
		},
	)
	.refine(
		(data) =>
			!data.prazo ||
			!data.dataAplicacao ||
			data.prazo >= data.dataAplicacao,
		{
			path: ["prazo"],
			message: "O prazo não pode ser anterior à data de aplicação.",
		},
	);

export type UpdateMedidaDTO = z.infer<typeof updateMedidaSchema>;
