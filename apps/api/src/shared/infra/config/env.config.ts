import { z } from "zod";

const envSchema = z.object({
	PORT: z.coerce
		.number({ message: "PORT deve ser um número válido." })
		.int({ message: "PORT deve ser um número inteiro (ex: 5500)." })
		.min(1, { message: "PORT deve ser maior que 0." })
		.max(65535, { message: "PORT deve ser no máximo 65535." })
		.default(5500),

	NODE_ENV: z
		.enum(["production", "development", "test"], {
			message: 'NODE_ENV deve ser "production", "development" ou "test".',
		})
		.default("production"),

	DATABASE_URL: z
		.string({ message: "DATABASE_URL é obrigatória." })
		.min(1, { message: "DATABASE_URL não pode estar vazia." }),
	
	JWT_SECRET: z.string().min(32, 'JWT_SECRET precisa de 32+ caracteres'),
    JWT_EXPIRES_IN: z.string().default('1d'),

	ADMIN_USERNAME: z.string().optional(),

	ADMIN_PASSWORD: z
		.string()
		.min(6, {
			message: "ADMIN_PASSWORD deve ter pelo menos 6 caracteres.",
		})
		.optional(),
});

export const env = envSchema.parse(process.env);
