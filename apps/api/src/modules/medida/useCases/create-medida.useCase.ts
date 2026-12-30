import { MedidaRepository } from "../repositories/medida.repository";
import { Medida } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import {
	ConflictError,
	InternalServerError,
	NotFoundError,
} from "@/shared/kernel/errors/defaults";
import { CreateMedidaDTO } from "../dto/create-medida.dto";

export class CreateMedidaUseCase {
	constructor(private readonly repository: MedidaRepository) {}
	async execute(
		data: CreateMedidaDTO & { userId: number },
	): Promise<
		Either<NotFoundError | ConflictError | InternalServerError, Medida>
	> {
		const vinculo = await this.repository.findOcorrenciaAlunoById(
			data.ocorrenciaAlunoId,
		);

		if (!vinculo) {
			return left(
				new NotFoundError(
					"Vínculo entre ocorrência e aluno não encontrado.",
				),
			);
		}

		if (vinculo.ocorrencia.anulada) {
			return left(
				new ConflictError(
					"Não é possível registar medidas numa ocorrência anulada.",
				),
			);
		}

		const tipoMedida = await this.repository.findTipoMedidaActivaById(
			data.tipoMedidaId,
		);

		if (!tipoMedida) {
			return left(
				new NotFoundError("Tipo de medida não encontrado ou inactivo."),
			);
		}

		const medida = await this.repository.create({
			userId: data.userId,
			tipoMedidaId: data.tipoMedidaId,
			ocorrenciaAlunoId: data.ocorrenciaAlunoId,
			dataAplicacao: data.dataAplicacao,
			prazo: data.prazo,
			descricao: data.descricao,
			estado: data.estado,
		});

		if (!medida) {
			return left(new InternalServerError("Erro ao registar a medida."));
		}

		return right(medida);
	}
}

export const createMedidaUseCase = new CreateMedidaUseCase(
	new MedidaRepository(),
);
