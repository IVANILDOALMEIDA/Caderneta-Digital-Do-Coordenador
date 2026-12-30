import type { FastifyReply, FastifyRequest } from "fastify";
import { AppError } from "@/shared/kernel/errors/defaults";
import { getAlunoParamsSchema } from "../dto/get-aluno.dto";
import { GetAlunoUseCase } from "../useCases/get-aluno.useCase";
import { AlunoRepository } from "../repositories/aluno.repository";

export const GetAlunoController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
    const resultado = getAlunoParamsSchema.safeParse(request.params);
   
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

    try {
      const useCase = new GetAlunoUseCase(new AlunoRepository());
      const aluno = await useCase.execute(resultado.data.id);
      return reply.status(200).send(aluno);
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({ message: error.message });
      }
      throw error;
    }
  
}