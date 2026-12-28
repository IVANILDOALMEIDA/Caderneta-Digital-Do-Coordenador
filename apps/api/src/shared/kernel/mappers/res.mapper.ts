import { z } from "zod";

const statusMap = {
	200: "Requisição processada com sucesso.",
	201: "Recurso criado com sucesso.",
	202: "Requisição aceite para processamento assíncrono.",
	204: "Operação efetuada com sucesso sem conteúdo de retorno.",
	400: "Dados inválidos ou campos obrigatórios ausentes.",
	401: "Usuário não autenticado ou credenciais inválidas.",
	403: "Usuário autenticado, mas sem permissão para executar esta ação.",
	404: "Recurso não encontrado.",
	409: "Conflito de estado com um recurso existente.",
	410: "O recurso solicitado não está mais disponível.",
	413: "O corpo da requisição excede o tamanho máximo permitido.",
	415: "Formato de mídia (Content-Type) não suportado.",
	422: "Os dados enviados não puderam ser processados devido a regras de negócio.",
	429: "Limite de requisições excedido. Tente novamente mais tarde.",
	500: "Erro interno inesperado no servidor.",
	502: "Resposta inválida recebida do servidor upstream.",
	503: "Serviço temporariamente indisponível.",
	504: "O tempo limite da requisição esgotou-se no gateway.",
} as const satisfies Record<number, string>;

type StatusCode = keyof typeof statusMap;
function isErrorStatus(status: StatusCode): boolean {
	return status >= 400;
}

export function resSchema<Shape extends z.ZodRawShape>(
	status: StatusCode,
	shape?: Shape,
	describe?: string,
) {
	const messageDescription = isErrorStatus(status)
		? "Mensagem descritiva do erro retornada pela API."
		: "Mensagem descritiva do sucesso retornado pela API.";

	const schema = z.object({
		message: z.string().describe(messageDescription),
	});

	const d = describe ? describe : statusMap[status];
	return shape ? schema.extend(shape).describe(d) : schema.describe(d);
}

export const slugParam = z.object({
	slug: z
		.string({ error: "Slug é obrigatório." })
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido."),
});
