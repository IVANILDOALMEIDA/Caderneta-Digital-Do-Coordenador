import type { FastifyReply, FastifyRequest } from "fastify";
import { listAlunosSchema } from "../dto/list-alunos.dto";
import { ListAlunosUseCase } from "../useCases/list-alunos.useCase";
import { AlunoRepository } from "../repositories/aluno.repository";

export const ListAlunosController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
    const resultado = listAlunosSchema.safeParse(request.query);


    if (!resultado.success) {
      return reply
        .status(400)
        .type("application/problem+json")
        .send({
          message: "Erro de validação nos dados da requisição",
          issues: resultado.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        });
    }

    const useCase = new ListAlunosUseCase(new AlunoRepository());
    const lista = await useCase.execute(resultado.data);
    return reply.status(200).send(lista);
  
}