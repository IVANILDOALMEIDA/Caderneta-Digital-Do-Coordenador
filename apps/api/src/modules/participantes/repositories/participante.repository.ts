import { db, Participante } from "@/shared/infra/database";
import { CreateParticipanteDTO } from "../dto/create-participante.dto";
import { UpdateParticipanteDTO } from "../dto/update-participante.dto";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";
 
interface FindAllParams extends PaginationParams {
    path: string;
    ocorrenciaId: number;
}

export class ParticipanteRepository {
        async findAll({
                page = 1,
                limit = 10,
                path,
                ocorrenciaId
            }: FindAllParams): Promise<Pagination<Participante>>{
                const skip = (page - 1) * limit;
            const where = { ocorrenciaId };
    
            const [data, total] = await Promise.all([
                db.participante.findMany({
                    where: { },
                    skip,
                    take: limit,
                    orderBy: { id: "asc" },
                }),
                db.participante.count({ where }),
            ]);
    
            const lastPage = Math.max(1, Math.ceil(total / limit));
            const from = total === 0 ? 0 : skip + 1;
            const to = total === 0 ? 0 : skip + data.length;
    
            return {
                data,
                meta: {
                    currentPage: page,
                    from,
                    lastPage,
                    path,
                    perPage: limit,
                    to,
                    total,
                },
            };
        }
    
    async findOne(participanteId: number) {
        return db.participante.findUnique({ where: { id: participanteId }});
    }

    async findOcorrenciaById(ocorrenciaId: number) {
        return db.ocorrencia.findUnique({ where: { id: ocorrenciaId}});
    }
    
    async create(data: CreateParticipanteDTO & { ocorrenciaId: number }) {
        return await db.participante.create({
            data: {
                tipo: data.tipo,
                nome: data.nome,
                funcao: data.funcao,
                nota: data.nota,
                ocorrencia: {
                    connect: { id: data.ocorrenciaId }
                },
                aluno: {
                    connect: { id: data.alunoId }
                }
            }
        })
    }
    
    async update(participanteId: number, ocorrenciaId: number, data: UpdateParticipanteDTO) {
         return await db.participante.update({
            where: { id: participanteId, ocorrenciaId },
            data: {
                tipo: data.tipo,
                nome: data.nome,
                funcao: data.funcao,
                nota: data.nota,
            }
        })
    }
    
    async delete(participanteId: number, ocorrenciaId: number) {
        return await db.participante.delete({
            where: { id: participanteId, ocorrenciaId },
        })
    }
}