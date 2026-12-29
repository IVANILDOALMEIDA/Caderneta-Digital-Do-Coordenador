import type { ZodError } from "zod";

export function formatValidationError(error: ZodError) {
  return {
    message: "Dados inválidos. Corrija os campos indicados e tente de novo.",
    errors: error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    })),
  };
}