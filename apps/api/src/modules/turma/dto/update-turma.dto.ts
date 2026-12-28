import z from "zod";
import { createTurmaSchema } from "./create-turma.dto";

export const updateTurmaSchema = createTurmaSchema.omit({
    classeId: true,
    cursoId: true,
    turnoId: true,
});

export type UpdateTurmaDTO = z.infer<typeof updateTurmaSchema>;