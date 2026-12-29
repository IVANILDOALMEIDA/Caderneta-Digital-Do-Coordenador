import type { ListAlunosDTO } from "../dto/list-alunos.dto";
import { AlunoRepository } from "../repositories/aluno.repository";

export class ListAlunosUseCase {
  constructor(private readonly repository: AlunoRepository) {}

  async execute(filtros: ListAlunosDTO) {
    const { total, alunos } = await this.repository.list(filtros);

    return {
      dados: alunos,
      total,
      pagina: filtros.pagina,
      limite: filtros.limite,
      totalPaginas: Math.ceil(total / filtros.limite),
    };
  }
}