import { ClasseRepository } from "../repositories/classe.repository";
import { Classe } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError } from "@/shared/kernel/errors/defaults";

export class FindOneClasseUseCase {
    constructor(private readonly repository: ClasseRepository) {}
    async execute(classeId: number): Promise<Either<ConflictError, Classe>>  {
        const classe = await this.repository.findOne(classeId);

        if (!classe) {
           return left(new ConflictError("Classe não existe."));
        }

        return right(classe);
    }
}

export const findOneClasseUseCase = new FindOneClasseUseCase(new ClasseRepository())