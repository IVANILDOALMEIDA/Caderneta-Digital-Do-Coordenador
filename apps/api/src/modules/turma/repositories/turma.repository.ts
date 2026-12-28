import { db, Turma } from "@/shared/infra/database";
import { CreateTurmaDTO } from "../dto/create-turma.dto";
import { UpdateTurmaDTO } from "../dto/update-turma.dto";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";

interface FindAllParams extends PaginationParams {
    path: string;
}

export class TurmaRepository {
    async findAll({
                page = 1,
                limit = 10,
                path,
            }: FindAllParams): Promise<Pagination<Turma>>{
             const skip = (page - 1) * limit;
            const where = { activo: true };
    
            const [data, total] = await Promise.all([
                db.turma.findMany({
                    where,
                    skip,
                    take: limit,
                    orderBy: { id: "asc" },
                }),
                db.turma.count({ where }),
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
    
    async findOne(turmaId: number) {
        return db.turma.findUnique({ where: { id: turmaId, activo: true }});
    }
    
    async create(data: CreateTurmaDTO) {
        return await db.turma.create({
            data: {
                designacao: data.designacao,
                anoLectivo: data.anoLectivo,
                activo: data.activo,
                turno: { connect: { id: data.turnoId }},
                curso: { connect: { id: data.cursoId }},
                classe: { connect: { id: data.classeId }},
            }
        })
    }
    
    async update(turmaId: number, data: UpdateTurmaDTO) {
         return await db.turma.update({
            where: { id: turmaId },
            data: {
                designacao: data.designacao,
                anoLectivo: data.anoLectivo,
                activo: data.activo,
            }
        })
    }
    
    async softDelete(turmaId: number) {
        return await db.turma.update({
            where: { id: turmaId },
            data: { activo: false }
        })
    }

    async restore(turmaId: number) {
        return await db.turma.update({
            where: { id: turmaId },
            data: { activo: true }
        })
    }
}