import { ClasseRepository } from "../repositories/classe.repository";
import { Classe } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";

export class CreateClasseUseCase {
    constructor(private readonly repository: ClasseRepository) {}
    async execute(data: CreateClasseDTO): Promise<Either<ConflictError | InternalServerError, Classe>>  {
        const classeAlreadyExists = await this.repository.findByName(data.name);

        if (classeAlreadyExists) {
           return left(new ConflictError("Classe já existe."));
        }

        const classe = await this.repository.create(data);

		if (!classe) {
			return left(new InternalServerError("Erro ao criar classe."));
		}

        return right(classe);
    }
}

export const createClasseUseCase = new CreateClasseUseCase(new ClasseRepository())