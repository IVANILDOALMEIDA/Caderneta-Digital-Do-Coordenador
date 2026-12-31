import { AppError } from "@/shared/kernel/errors/defaults/index";
import { isUniqueViolation } from "@/shared/kernel/errors/prisma-errors";
import type { UpdateAlunoDTO } from "../dto/update-aluno.dto";
import { AlunoRepository } from "../repositories/aluno.repository";
import { dateOnlyToDate } from "@/shared/kernel/date.utils";

const MENSAGEM_REPETIDO =
	"Já existe outro aluno com este número de processo. Verifique o número indicado.";

export class UpdateAlunoUseCase {
	constructor(private readonly repository: AlunoRepository) {}

	async execute(id: number, input: UpdateAlunoDTO) {
		const aluno = await this.repository.findById(id);
		if (!aluno) {
			throw new AppError("Aluno não encontrado.", 404);
		}

		if (input.turmaId !== undefined) {
			const turma = await this.repository.findTurmaById(input.turmaId);
			if (!turma) {
				throw new AppError(
					"A turma indicada não existe. Escolha uma turma da lista.",
					422,
				);
			}
		}

		// O número só é verificado se mudou, e ignora o próprio aluno
		if (
			input.numeroProcesso !== undefined &&
			input.numeroProcesso !== aluno.numeroProcesso
		) {
			const existente = await this.repository.findByNumeroProcesso(
				input.numeroProcesso,
			);
			if (existente && existente.id !== id) {
				throw new AppError(MENSAGEM_REPETIDO, 409);
			}
		}

		try {
			return await this.repository.update(id, {
				...(input.numeroProcesso !== undefined && {
					numeroProcesso: input.numeroProcesso,
				}),
				...(input.nomeCompleto !== undefined && {
					nomeCompleto: input.nomeCompleto,
				}),
				...(input.dataNascimento !== undefined && {
					dataNascimento: input.dataNascimento,
				}),
				...(input.turmaId !== undefined && { turmaId: input.turmaId }),
			});
		} catch (error) {
			if (isUniqueViolation(error)) {
				throw new AppError(MENSAGEM_REPETIDO, 409);
			}
			throw error;
		}
	}
}

export const updateAlunoUseCase = new UpdateAlunoUseCase(new AlunoRepository());
