import { FastifyReply, FastifyRequest } from "fastify";
import { updateTurnoUseCase } from "../useCases/update-turno.useCase";
import {
	type UpdateTurnoDTO,
	updateTurnoSchema,
} from "../dto/update-turno.dto";
import { BaseTurnoParamDTO, baseTurnoParamSchema } from "../dto/metadate.dto";

export const UpdateTurnoController = async (
	request: FastifyRequest<{
		Params: BaseTurnoParamDTO;
		Body: UpdateTurnoDTO;
	}>,
	reply: FastifyReply,
) => {
	const parsedParams = baseTurnoParamSchema.safeParse(request.params);

	if (!parsedParams.success) {
		return reply.status(400).type("application/problem+json").send({
			message: "Parâmetros de consulta inválidos",
			issues: parsedParams.error.issues,
		});
	}

	const parsed = updateTurnoSchema.safeParse(request.body);

	if (!parsed.success) {
		return reply
			.status(400)
			.type("application/problem+json")
			.send({
				message: "Erro de validação nos dados da requisição",
				issues: parsed.error.issues.map((i) => ({
					path: i.path.join("."),
					message: i.message,
				})),
			});
	}
	const turnoId = parsedParams.data.id;
	const result = await updateTurnoUseCase.execute(turnoId, parsed.data);

	if (result.isLeft()) {
		return reply
			.status(result.value.statusCode)
			.type("application/problem+json")
			.send({ message: result.value.message });
	}

	return reply.send({
		message: "Turno actializado com sucesso.",
		data: result.value,
	});
};
