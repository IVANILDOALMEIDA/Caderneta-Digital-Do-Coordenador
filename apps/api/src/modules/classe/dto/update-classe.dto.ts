import z from "zod";
import { createClasseSchema } from "./create-classe.dto";

export const updateClasseSchema = createClasseSchema;

export type UpdateClasseDTO = z.infer<typeof updateClasseSchema>;
