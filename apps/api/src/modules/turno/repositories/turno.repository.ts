import { db, Turno } from "@/shared/infra/database";
import { CreateTurnoDTO } from "../dto/create-turno.dto";
import { UpdateTurnoDTO } from "../dto/update-turno.dto";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";
 
interface FindAllParams extends PaginationParams {
    path: string;
}

export class TurnoRepository {
        async findAll({
                page = 1,
                limit = 10,
                path,
            }: FindAllParams): Promise<Pagination<Turno>>{
                const skip = (page - 1) * limit;
            const where = { activo: true };
    
            const [data, total] = await Promise.all([
                db.turno.findMany({
                    where,
                    skip,
                    take: limit,
                    orderBy: { id: "asc" },
                }),
                db.turno.count({ where }),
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
    
    async findOne(turnoId: number) {
        return db.turno.findUnique({ where: { id: turnoId, activo: true }});
    }
    
    async findByName(nome: string) {
        return db.turno.findUnique({ where: { nome, activo: true }});
    }
    
    async create(data: CreateTurnoDTO) {
        return await db.turno.create({
            data: {
                nome: data.nome,
                activo: data.activo
            }
        })
    }
    
    async update(turnoId: number, data: UpdateTurnoDTO) {
         return await db.turno.update({
            where: { id: turnoId },
            data: {
                nome: data.nome,
                activo: data.activo
            }
        })
    }
    
    async softDelete(turnoId: number) {
        return await db.turno.update({
            where: { id: turnoId },
            data: { activo: false }
        })
    }

    async restore(turnoId: number) {
        return await db.turno.update({
            where: { id: turnoId },
            data: { activo: true }
        })
    }
}