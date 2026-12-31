import { AppError } from "@/shared/kernel/errors/defaults";
import { isUniqueViolation } from "@/shared/kernel/errors/prisma-errors";
import type { AddAlunosOcorrenciaDTO } from "../dto/add-alunos-ocorrencia.dto";
import { OcorrenciaRepository } from "../repositories/ocorrencia.repository";

// Mesmo limite do registo da ocorrência
const LIMITE_ALUNOS = 50;

const MENSAGEM_JA_ASSOCIADOS =
	"Alguns alunos já estão associados a esta ocorrência";

export class AddAlunosOcorrenciaUseCase {
	constructor(private readonly repository: OcorrenciaRepository) {}

	async execute(id: number, input: AddAlunosOcorrenciaDTO) {
		const ocorrencia = await this.repository.findBasicById(id);
		if (!ocorrencia) {
			throw new AppError("Ocorrência não encontrada.", 404);
		}

		if (ocorrencia.anulada) {
			throw new AppError(
				"Não é possível associar alunos a uma ocorrência anulada. Restaure-a primeiro.",
				409,
			);
		}

		const idsNovos = input.alunos.map((a) => a.alunoId);
		const encontrados = await this.repository.findAlunosByIds(idsNovos);
		const alunosPorId = new Map(encontrados.map((a) => [a.id, a]));

		const inexistentes = idsNovos.filter(
			(alunoId) => !alunosPorId.has(alunoId),
		);
		if (inexistentes.length > 0) {
			throw new AppError(
				`Os seguintes alunos não existem: ${inexistentes.join(", ")}. Verifique os identificadores indicados.`,
				422,
			);
		}

		const desactivados = encontrados
			.filter((a) => !a.activo)
			.map((a) => a.nomeCompleto);
		if (desactivados.length > 0) {
			throw new AppError(
				`Não é possível associar alunos desactivados: ${desactivados.join(", ")}. Retire-os da lista ou reactive-os primeiro.`,
				422,
			);
		}

		const jaAssociados = await this.repository.findAlunoLinks(id, idsNovos);
		if (jaAssociados.length > 0) {
			const nomes = jaAssociados.map(
				(vinculo) =>
					alunosPorId.get(vinculo.alunoId)?.nomeCompleto ??
					`n.º ${vinculo.alunoId}`,
			);
			throw new AppError(
				`${MENSAGEM_JA_ASSOCIADOS}: ${nomes.join(", ")}. Retire-os da lista e tente de novo.`,
				409,
			);
		}

		const totalActual = await this.repository.countAlunos(id);
		if (totalActual + input.alunos.length > LIMITE_ALUNOS) {
			throw new AppError(
				`Uma ocorrência pode ter no máximo ${LIMITE_ALUNOS} alunos. Esta já tem ${totalActual}.`,
				422,
			);
		}

		try {
			// Associa todos numa só transacção (ou entram todos, ou nenhum)
			// e devolve a lista completa de alunos da ocorrência
			return await this.repository.addAlunos(id, input.alunos);
		} catch (error) {
			// Dois pedidos em simultâneo com o mesmo aluno: a base de dados decide
			if (isUniqueViolation(error)) {
				throw new AppError(
					`${MENSAGEM_JA_ASSOCIADOS}. Actualize a página e tente de novo.`,
					409,
				);
			}
			throw error;
		}
	}
}

export const addAlunosOcorrenciaUseCase = new AddAlunosOcorrenciaUseCase(
	new OcorrenciaRepository(),
);
