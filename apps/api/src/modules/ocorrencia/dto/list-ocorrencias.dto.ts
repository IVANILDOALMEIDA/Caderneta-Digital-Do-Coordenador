import { z } from "zod";
import { EstadoMedida, Gravidade } from "@/shared/infra/database";

const texto = (campo: string) =>
	z.string({
		error: (issue) =>
			issue.input === undefined
				? `${campo} é obrigatório.`
				: `${campo} deve ser um texto.`,
	});

const idOpcional = (campo: string) =>
	z.coerce
		.number({
			error: `${campo} deve ser indicado pelo seu identificador (número).`,
		})
		.int(`${campo} deve ser um número inteiro.`)
		.positive(`${campo} deve ser um número positivo.`)
		.optional();

// Aceita só AAAA-MM-DD e uma data real (rejeita 2026-02-31)
function ehDataValida(valor: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
	const data = new Date(`${valor}T00:00:00.000Z`);
	return (
		!Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor)
	);
}

const dataOpcional = (campo: string) =>
	texto(campo)
		.refine(
			ehDataValida,
			`${campo} deve estar no formato AAAA-MM-DD (por exemplo, 2026-12-10) e ser uma data real.`,
		)
		.optional();

export const listOcorrenciasSchema = z
	.object({
		page: z.coerce
			.number({ error: "A página deve ser um número." })
			.int("A página deve ser um número inteiro.")
			.min(1, "A página deve ser 1 ou superior.")
			.default(1),
		limit: z.coerce
			.number({ error: "O limite deve ser um número." })
			.int("O limite deve ser um número inteiro.")
			.min(1, "O limite deve ser 1 ou superior.")
			.max(100, "O limite máximo é 100.")
			.default(20),
		// Procura no local, descrição, categoria, alunos (nome ou n.º de processo) e participantes
		search: texto("A pesquisa")
			.trim()
			.max(150, "A pesquisa deve ter no máximo 150 caracteres.")
			.optional(),
		dataInicio: dataOpcional("A data de início"),
		dataFim: dataOpcional("A data de fim"),
		turnoId: idOpcional("O turno"),
		turmaId: idOpcional("A turma"),
		alunoId: idOpcional("O aluno"),
		categoriaId: idOpcional("A categoria"),
		gravidade: z
			.enum(Gravidade, {
				error: `Gravidade inválida. Use um destes valores: ${Object.values(Gravidade).join(", ")}.`,
			})
			.optional(),
		estadoMedida: z
			.enum(EstadoMedida, {
				error: `Estado da medida inválido. Use um destes valores: ${Object.values(EstadoMedida).join(", ")}.`,
			})
			.optional(),
		// Aceita "true"/"false" (query string) e também booleano (quando já validado)
		anulada: z
			.union([z.boolean(), z.enum(["true", "false"])], {
				error: "O filtro 'anulada' deve ser true ou false.",
			})
			.transform((valor) => valor === true || valor === "true")
			.optional(),
	})
	.refine(
		(query) =>
			!query.dataInicio ||
			!query.dataFim ||
			query.dataInicio <= query.dataFim,
		{
			error: "A data de início não pode ser posterior à data de fim.",
			path: ["dataInicio"],
		},
	);

export type ListOcorrenciasDTO = z.infer<typeof listOcorrenciasSchema>;
