import { ClasseRepository } from "../repositories/classe.repository";
import { Classe } from "@/shared/infra/database";
import { Either, left, right } from "@/shared/kernel/errors/either";
import { ConflictError, InternalServerError } from "@/shared/kernel/errors/defaults";
import { UpdateClasseDTO } from "../dto/update-classe.dto";

export class UpdateClasseUseCase {
    constructor(private readonly repository: ClasseRepository) {}
    async execute(classeId: number, data: UpdateClasseDTO): Promise<Either<ConflictError | InternalServerError, Classe>>  {
        const classeAlreadyExists = await this.repository.findOne(classeId);

        if (!classeAlreadyExists) {
           return left(new ConflictError("Classe não existe."));
        }

        const classe = await this.repository.update(classeId, data);

		if (!classe) {
			return left(new InternalServerError("Erro ao actializar o classe."));
		}

        return right(classe);
    }
}

export const updateClasseUseCase = new UpdateClasseUseCase(new ClasseRepository())