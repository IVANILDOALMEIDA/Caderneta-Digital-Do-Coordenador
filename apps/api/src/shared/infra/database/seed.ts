import argon2 from "argon2";
import { db } from ".";
import { Perfil } from "@/shared/infra/database";
import { env } from "@/shared/infra/config/env.config";

async function main() {
	const username = env.ADMIN_USERNAME;
	const password = env.ADMIN_PASSWORD;

	if (!username || !password) {
		throw new Error(
			"Variáveis ADMIN_USERNAME e ADMIN_PASSWORD são obrigatórias para o seed.",
		);
	}

	const passwordHash = await argon2.hash(password);

	await db.utilizador.upsert({
		where: { identificador: username },
		update: {
			activo: true,
			perfil: Perfil.ADMINISTRADOR,
			passwordHash,
		},
		create: {
			nome: "Administrador",
			identificador: username,
			passwordHash,
			perfil: Perfil.ADMINISTRADOR,
			activo: true,
			turnoId: null,
		},
	});

	console.log("Seed concluído.");
}

main()
	.catch((erro) => {
		console.error(erro);
		process.exitCode = 1;
	})
	.finally(() => db.$disconnect());
