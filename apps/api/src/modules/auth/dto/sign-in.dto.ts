import { z } from "zod";

export const signInSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "O username deve ter pelo menos 3 caracteres")
    .max(30, "O username deve ter no máximo 30 caracteres")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "O username só pode conter letras, números, ponto, underscore e hífen"
    ),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

export type SignInDTO = z.infer<typeof signInSchema>;