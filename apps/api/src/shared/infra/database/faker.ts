// Dados de teste 100% FICTÍCIOS (Lei n.º 22/11, Protecção de Dados Pessoais).
// Nunca usar nomes, contactos ou números de processo de pessoas reais.
import "dotenv/config";
import { randomBytes, scryptSync } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";

if (process.env.NODE_ENV === "production") {
	throw new Error("O seed de teste não pode correr em produção.");
}

const prisma = new PrismaClient({
	adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Formato "salt:hash". O login tem de verificar a palavra-passe da mesma forma.
function hashPassword(password: string) {
	const salt = randomBytes(16).toString("hex");
	return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

async function main() {
	// Turnos
	const turnos = [];
	for (const nome of ["Manhã", "Tarde", "Noite"]) {
		turnos.push(
			await prisma.turno.upsert({
				where: { nome },
				update: {},
				create: { nome, activo: true },
			}),
		);
	}
	const [manha, tarde] = turnos;

	// Utilizadores (um ou mais por perfil)
	const utilizadores = [
		{
			identificador: "admin",
			nome: "Administrador Teste",
			perfil: "ADMINISTRADOR",
			turnoId: null,
		},
		{
			identificador: "coord.manha",
			nome: "Coordenador Teste Manhã",
			perfil: "COORDENADOR",
			turnoId: manha.id,
		},
		{
			identificador: "coord.tarde",
			nome: "Coordenadora Teste Tarde",
			perfil: "COORDENADOR",
			turnoId: tarde.id,
		},
		{
			identificador: "direccao",
			nome: "Direcção Teste",
			perfil: "DIRECCAO",
			turnoId: null,
		},
	] as const;

	for (const u of utilizadores) {
		await prisma.utilizador.upsert({
			where: { identificador: u.identificador },
			update: {},
			create: { ...u, passwordHash: hashPassword("Teste@123") },
		});
	}

	// Cursos
	const cursos = [];
	for (const nome of ["Informática", "Contabilidade"]) {
		cursos.push(
			await prisma.curso.upsert({
				where: { nome },
				update: {},
				create: { nome, activo: true },
			}),
		);
	}

	// Classes
	const classes = [];
	for (const designacao of ["10.ª", "11.ª", "12.ª", "13.ª"]) {
		classes.push(
			await prisma.classe.upsert({
				where: { designacao },
				update: {},
				create: { designacao, activo: true },
			}),
		);
	}

	// Turmas
	const dadosTurmas = [
		{
			designacao: "INF10A",
			turnoId: manha.id,
			cursoId: cursos[0].id,
			classeId: classes[0].id,
		},
		{
			designacao: "INF11A",
			turnoId: manha.id,
			cursoId: cursos[0].id,
			classeId: classes[1].id,
		},
		{
			designacao: "CONT10A",
			turnoId: tarde.id,
			cursoId: cursos[1].id,
			classeId: classes[0].id,
		},
	];

	const turmas = [];
	for (const dados of dadosTurmas) {
		const turma = { ...dados, anoLectivo: "2026/2027" };
		turmas.push(
			await prisma.turma.upsert({
				where: {
					designacao_anoLectivo_turnoId_cursoId_classeId: turma,
				},
				update: {},
				create: { ...turma, activo: true },
			}),
		);
	}

	// Alunos, encarregados e respectiva ligação
	const familias = [
		{
			aluno: "Aluno Fictício Um",
			nascimento: "2010-03-15",
			turma: 0,
			encarregado: "Encarregado Fictício Um",
			parentesco: "Pai",
		},
		{
			aluno: "Aluna Fictícia Dois",
			nascimento: "2010-07-02",
			turma: 0,
			encarregado: "Encarregada Fictícia Dois",
			parentesco: "Mãe",
		},
		{
			aluno: "Aluno Fictício Três",
			nascimento: "2009-11-20",
			turma: 1,
			encarregado: "Encarregada Fictícia Três",
			parentesco: "Tia",
		},
		{
			aluno: "Aluna Fictícia Quatro",
			nascimento: "2009-05-08",
			turma: 1,
			encarregado: "Encarregado Fictício Quatro",
			parentesco: "Avô",
		},
		{
			aluno: "Aluno Fictício Cinco",
			nascimento: "2010-01-27",
			turma: 2,
			encarregado: "Encarregada Fictícia Cinco",
			parentesco: "Mãe",
		},
		{
			aluno: "Aluna Fictícia Seis",
			nascimento: "2010-09-13",
			turma: 2,
			encarregado: "Encarregado Fictício Seis",
			parentesco: "Pai",
		},
	];

	for (const [i, f] of familias.entries()) {
		const numeroProcesso = `TESTE-${String(i + 1).padStart(4, "0")}`;
		const telefone = `00000000${i + 1}`; // número propositadamente inválido

		const aluno = await prisma.aluno.upsert({
			where: { numeroProcesso },
			update: {},
			create: {
				numeroProcesso,
				nomeCompleto: f.aluno,
				dataNascimento: new Date(f.nascimento),
				turmaId: turmas[f.turma].id,
			},
		});

		// Encarregado não tem campo único, por isso procura antes de criar
		const encarregado =
			(await prisma.encarregado.findFirst({ where: { telefone } })) ??
			(await prisma.encarregado.create({
				data: { nomeCompleto: f.encarregado, telefone, activo: true },
			}));

		await prisma.alunoEncarregado.upsert({
			where: {
				alunoId_encarregadoId: {
					alunoId: aluno.id,
					encarregadoId: encarregado.id,
				},
			},
			update: {},
			create: {
				alunoId: aluno.id,
				encarregadoId: encarregado.id,
				parentesco: f.parentesco,
			},
		});
	}

	console.log("Faker concluído.");
}

main()
	.catch((erro) => {
		console.error(erro);
		process.exitCode = 1;
	})
	.finally(() => prisma.$disconnect());
