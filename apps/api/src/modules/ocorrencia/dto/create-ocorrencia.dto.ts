import { z } from "zod";
import {
	FuncaoParticipante,
	Gravidade,
	TipoParticipante,
} from "@/shared/infra/database";

const texto = (campo: string) =>
	z.string({
		error: (issue) =>
			issue.input === undefined
				? `${campo} é obrigatório.`
				: `${campo} deve ser um texto.`,
	});

const identificador = (obrigatorio: string, invalido: string) =>
	z
		.number({
			error: (issue) =>
				issue.input === undefined ? obrigatorio : invalido,
		})
		.int(invalido)
		.positive(invalido);

// AAAA-MM-DDTHH:mm[:ss[.sss]] seguido de Z ou de um desvio (+01:00)
const ISO_COM_FUSO =
	/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

// Tolerância para pequenas diferenças entre o relógio do cliente e o do servidor
const MARGEM_RELOGIO_MS = 5 * 60 * 1000;

function ehDataHoraValida(valor: string): boolean {
	const partes = ISO_COM_FUSO.exec(valor);
	if (!partes) return false;

	const ano = Number(partes[1]);
	const mes = Number(partes[2]);
	const dia = Number(partes[3]);
	const hora = Number(partes[4]);
	const minuto = Number(partes[5]);

	// Rejeita dias que não existem (ex.: 2026-02-31)
	const calendario = new Date(Date.UTC(ano, mes - 1, dia));

	return (
		calendario.getUTCFullYear() === ano &&
		calendario.getUTCMonth() === mes - 1 &&
		calendario.getUTCDate() === dia &&
		hora <= 23 &&
		minuto <= 59 &&
		!Number.isNaN(new Date(valor).getTime())
	);
}

function naoEstaNoFuturo(valor: string): boolean {
	// Se o formato for inválido, quem reporta o erro é a validação anterior
	if (!ehDataHoraValida(valor)) return true;
	return new Date(valor).getTime() <= Date.now() + MARGEM_RELOGIO_MS;
}

const alunoDaOcorrenciaSchema = z.object({
	alunoId: identificador(
		"O aluno é obrigatório.",
		"Indique o aluno pelo seu identificador (número).",
	),
	observacao: texto("A observação")
		.trim()
		.max(500, "A observação deve ter no máximo 500 caracteres.")
		.optional(),
});

const participanteSchema = z
	.object({
		tipo: z.enum(TipoParticipante, {
			error: (issue) =>
				issue.input === undefined
					? "O tipo de participante é obrigatório."
					: `Tipo de participante inválido. Use um destes valores: ${Object.values(TipoParticipante).join(", ")}.`,
		}),
		nome: texto("O nome do participante")
			.trim()
			.min(2, "O nome do participante deve ter pelo menos 2 caracteres.")
			.max(
				150,
				"O nome do participante deve ter no máximo 150 caracteres.",
			),
		funcao: z.enum(FuncaoParticipante, {
			error: (issue) =>
				issue.input === undefined
					? "A função do participante é obrigatória."
					: `Função inválida. Use um destes valores: ${Object.values(FuncaoParticipante).join(", ")}.`,
		}),
		nota: texto("A nota")
			.trim()
			.max(500, "A nota deve ter no máximo 500 caracteres.")
			.optional(),
		alunoId: identificador(
			"O aluno é obrigatório.",
			"Indique o aluno pelo seu identificador (número).",
		).optional(),
	})
	.refine(
		(p) => p.alunoId === undefined || p.funcao === FuncaoParticipante.ALUNO,
		{
			error: "Só pode indicar um aluno registado quando a função do participante for ALUNO.",
			path: ["funcao"],
		},
	);

export const createOcorrenciaSchema = z.object({
	dataHora: texto("A data e hora da ocorrência")
		.refine(
			ehDataHoraValida,
			"A data e hora devem estar no formato AAAA-MM-DDTHH:mm:ssZ (por exemplo, 2026-12-10T10:30:00Z) e ser uma data real.",
		)
		.refine(
			naoEstaNoFuturo,
			"A data e hora da ocorrência não podem estar no futuro.",
		),
	local: texto("O local")
		.trim()
		.min(2, "O local deve ter pelo menos 2 caracteres.")
		.max(150, "O local deve ter no máximo 150 caracteres."),
	descricao: texto("A descrição")
		.trim()
		.min(
			10,
			"A descrição deve ter pelo menos 10 caracteres. Descreva o que aconteceu com detalhe.",
		)
		.max(5000, "A descrição deve ter no máximo 5000 caracteres."),
	gravidade: z.enum(Gravidade, {
		error: (issue) =>
			issue.input === undefined
				? "A gravidade é obrigatória."
				: `Gravidade inválida. Use um destes valores: ${Object.values(Gravidade).join(", ")}.`,
	}),
	categoriaId: identificador(
		"A categoria é obrigatória.",
		"Escolha uma categoria válida.",
	),
	turnoId: identificador(
		"O turno é obrigatório.",
		"Escolha um turno válido.",
	),
	alunos: z
		.array(alunoDaOcorrenciaSchema, {
			error: (issue) =>
				issue.input === undefined
					? "Indique pelo menos um aluno envolvido na ocorrência."
					: "Os alunos devem ser indicados numa lista.",
		})
		.min(1, "Indique pelo menos um aluno envolvido na ocorrência.")
		.max(50, "Uma ocorrência pode ter no máximo 50 alunos.")
		.refine(
			(lista) =>
				new Set(lista.map((a) => a.alunoId)).size === lista.length,
			"Há alunos repetidos na lista. Cada aluno só pode aparecer uma vez.",
		),
	participantes: z
		.array(participanteSchema, {
			error: "Os participantes devem ser indicados numa lista.",
		})
		.max(50, "Uma ocorrência pode ter no máximo 50 participantes.")
		.optional(),
});

export type CreateOcorrenciaDTO = z.infer<typeof createOcorrenciaSchema>;
