import { db, TipoMedida } from "@/shared/infra/database";
import { CreateTipoMedidaDTO } from "../dto/create-tipo-medida.dto";
import { UpdateTipoMedidaDTO } from "../dto/update-tipo-medida.dto";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";
 
interface FindAllParams extends PaginationParams {
    path: string;
}

export class TipoMedidaRepository {
        async findAll({
                page = 1,
                limit = 10,
                path,
            }: FindAllParams): Promise<Pagination<TipoMedida>>{
                const skip = (page - 1) * limit;
            const where = { activo: true };
    
            const [data, total] = await Promise.all([
                db.tipoMedida.findMany({
                    where,
                    skip,
                    take: limit,
                    orderBy: { id: "asc" },
                }),
                db.tipoMedida.count({ where }),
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
    
    async findOne(tipoMedidaId: number, activo?: boolean) {
        if (activo === undefined) {
            return db.tipoMedida.findUnique({ where: { id: tipoMedidaId } });
        }

        return db.tipoMedida.findFirst({
            where: { id: tipoMedidaId, activo },
        });
    }
    
    async findByName(nome: string) {
        return db.tipoMedida.findUnique({ where: { nome, activo: true }});
    }
    
    async create(data: CreateTipoMedidaDTO) {
        return await db.tipoMedida.create({
            data: {
                nome: data.nome,
                activo: data.activo
            }
        })
    }
    
    async update(tipoMedidaId: number, data: UpdateTipoMedidaDTO) {
         return await db.tipoMedida.update({
            where: { id: tipoMedidaId },
            data: {
                nome: data.nome,
                activo: data.activo
            }
        })
    }
    
    async softDelete(tipoMedidaId: number) {
        return await db.tipoMedida.update({
            where: { id: tipoMedidaId },
            data: { activo: false }
        })
    }

    async restore(tipoMedidaId: number) {
        return await db.tipoMedida.update({
            where: { id: tipoMedidaId },
            data: { activo: true }
        })
    }
}