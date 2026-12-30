import z from "zod";
import { createCursoSchema } from "./create-curso.dto";

export const updateCursoSchema = createCursoSchema;

export type UpdateCursoDTO = z.infer<typeof updateCursoSchema>;
