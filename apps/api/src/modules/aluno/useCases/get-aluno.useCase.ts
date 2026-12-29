import { AppError } from "@/shared/kernel/errors/defaults";
import { AlunoRepository } from "../repositories/aluno.repository";

export class GetAlunoUseCase {
  constructor(private readonly repository: AlunoRepository) {}

  async execute(id: number) {
    const aluno = await this.repository.findById(id);
    if (!aluno) {
      throw new AppError("Aluno não encontrado.", 404);
    }
    return aluno;
  }
}