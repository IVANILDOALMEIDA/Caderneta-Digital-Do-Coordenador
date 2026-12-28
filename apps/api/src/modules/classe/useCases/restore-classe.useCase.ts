import { ClasseRepository } from "../repositories/classe.repository";
import { Classe } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { InternalServerError } from "@/shared/kernel/errors/defaults";

export class RestoreClasseUseCase {
    constructor(private readonly repository: ClasseRepository) {}
    async execute(classeId: number): Promise<Either<InternalServerError, Classe>>  {
        const classe = await this.repository.restore(classeId);

		if (!classe) {
			return left(new InternalServerError("Erro ao reativar o classe."));
		}

        return right(classe);
    }
}

export const restoreClasseUseCase = new RestoreClasseUseCase(new ClasseRepository())