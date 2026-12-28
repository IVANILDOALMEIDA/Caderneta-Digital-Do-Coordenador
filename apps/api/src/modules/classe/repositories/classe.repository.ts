import { Classe, db } from "@/shared/infra/database";
import { CreateClasseDTO } from "../dto/create-classe.dto";
import { UpdateClasseDTO } from "../dto/update-classe.dto";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";
 
interface FindAllParams extends PaginationParams {
	path: string;
}

export class ClasseRepository {
    async findAll({
		page = 1,
		limit = 10,
		path,
	}: FindAllParams): Promise<Pagination<Classe>>{
         const skip = (page - 1) * limit;
		const where = { activo: true };

		const [data, total] = await Promise.all([
			db.classe.findMany({
				where,
				skip,
				take: limit,
				orderBy: { id: "asc" },
			}),
			db.classe.count({ where }),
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
    
    async findOne(classeId: number) {
        return db.classe.findUnique({ where: { id: classeId, activo: true }});
    }
    
    async findByName(designacao: string) {
        return db.classe.findUnique({ where: { designacao,  activo: true }});
    }
    
    async create(data: CreateClasseDTO) {
        return await db.classe.create({
            data: {
                designacao: data.designacao,
                activo: data.activo
            }
        })
    }
    
    async update(classeId: number, data: UpdateClasseDTO) {
         return await db.classe.update({
            where: { id: classeId },
            data: {
                designacao: data.designacao,
                activo: data.activo
            }
        })
    }
    
    async softDelete(classeId: number) {
        return await db.classe.update({
            where: { id: classeId },
            data: { activo: false }
        })
    }

    async restore(classeId: number) {
        return await db.classe.update({
            where: { id: classeId },
            data: { activo: true }
        })
    }
}