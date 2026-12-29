import { AppError } from "@/shared/kernel/errors/defaults";
import { isUniqueViolation } from "../../../shared/kernel/errors/prisma-errors"
import type { CreateAlunoDTO } from "../dto/create-aluno.dto";
import { AlunoRepository } from "../repositories/aluno.repository";

const MENSAGEM_REPETIDO =
  "Já existe um aluno com este número de processo. Verifique o número ou consulte a ficha do aluno existente.";

export class CreateAlunoUseCase {
  constructor(private readonly repository: AlunoRepository) {}

  async execute(input: CreateAlunoDTO) {
    const turma = await this.repository.findTurmaById(input.turmaId);
    if (!turma) {
      throw new AppError("A turma indicada não existe. Escolha uma turma da lista.", 422);
    }

    const existente = await this.repository.findByNumeroProcesso(input.numeroProcesso);
    if (existente) {
      throw new AppError(MENSAGEM_REPETIDO, 409);
    }

    try {
      return await this.repository.create(input);
    } catch (error) {
      // Dois pedidos em simultâneo com o mesmo número: a base de dados decide
      if (isUniqueViolation(error)) {
        throw new AppError(MENSAGEM_REPETIDO, 409);
      }
      throw error;
    }
  }
}

export const createAlunoUseCase = new CreateAlunoUseCase(new AlunoRepository())