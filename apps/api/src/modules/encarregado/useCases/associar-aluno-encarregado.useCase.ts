import { EncarregadoRepository } from "../repositories/encarregado.repository";
import { AlunoEncarregado } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import {
	ConflictError,
	InternalServerError,
	NotFoundError,
} from "@/shared/kernel/errors/defaults";
import { AssociarAlunoDTO } from "../dto/associar-aluno-encarregado.dto";

export class AssociarAlunoEncarregadoUseCase {
	constructor(private readonly repository: EncarregadoRepository) {}
	async execute(
		encarregadoId: number,
		data: AssociarAlunoDTO & { alunoId: number },
	): Promise<
		Either<
			NotFoundError | ConflictError | InternalServerError,
			AlunoEncarregado
		>
	> {
		const encarregadoAlreadyExists = await this.repository.findOne(
			encarregadoId,
			true,
		);

		if (!encarregadoAlreadyExists) {
			return left(
				new NotFoundError("Encarregado de educação não encontrado."),
			);
		}

		if (encarregadoAlreadyExists.activo) {
			return left(
				new ConflictError(
					"Não é possível associar alunos a um encarregado inactivo.",
				),
			);
		}

		const aluno = await this.repository.findAlunoById(data.alunoId);

		if (!aluno) {
			return left(new NotFoundError("Aluno não encontrado."));
		}

		const associacaoAlreadyExists = await this.repository.findAssociacao(
			encarregadoId,
			data.alunoId,
		);

		if (associacaoAlreadyExists) {
			return left(
				new ConflictError(
					"Este encarregado já está associado ao aluno informado.",
				),
			);
		}

		const encarregado = await this.repository.associarAluno(
			encarregadoId,
			data,
		);

		if (!encarregado) {
			return left(
				new InternalServerError(
					"Erro ao associar aluno o encarregado.",
				),
			);
		}

		return right(encarregado);
	}
}

export const associarAlunoEncarregadoUseCase =
	new AssociarAlunoEncarregadoUseCase(new EncarregadoRepository());
