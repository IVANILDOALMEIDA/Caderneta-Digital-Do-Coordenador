import { z } from 'zod'

export const loginSchema = z.object({
  name: z.string().trim().min(1),
  // bcrypt só considera os primeiros 72 bytes
  password: z.string().min(1).max(72),
})

export type LoginInput = z.infer<typeof loginSchema>