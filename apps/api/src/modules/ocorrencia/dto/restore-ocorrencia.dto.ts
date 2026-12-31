import { z } from "zod";
import { getOcorrenciaParamsSchema } from "./get-ocorrencia.dto";

// O parâmetro da rota é o mesmo da consulta: reutiliza-se em vez de duplicar
export const restoreOcorrenciaParamsSchema = getOcorrenciaParamsSchema;

export type RestoreOcorrenciaParamsDTO = z.infer<
	typeof restoreOcorrenciaParamsSchema
>;
