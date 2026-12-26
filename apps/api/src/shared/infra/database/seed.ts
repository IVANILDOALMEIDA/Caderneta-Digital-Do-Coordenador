import { db } from "./";

async function main() {
	console.log("Seed executado com sucesso!");
}

main()
	.then(async () => {
		await db.$disconnect();
	})
	.catch(async (e) => {
		console.error(e);
		await db.$disconnect();
		process.exit(1);
	});
