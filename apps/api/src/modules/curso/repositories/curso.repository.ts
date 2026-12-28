import { Curso, db } from "@/shared/infra/database";
import { CreateCursoDTO } from "../dto/create-curso.dto";
import { UpdateCursoDTO } from "../dto/update-curso.dto";
import { Pagination, PaginationParams } from "@/shared/kernel/types/pagination.type";

interface FindAllParams extends PaginationParams {
    path: string;
}

export class CursoRepository {
    async findAll({
            page = 1,
            limit = 10,
            path,
        }: FindAllParams): Promise<Pagination<Curso>>{
         const skip = (page - 1) * limit;
		const where = { activo: true };

		const [data, total] = await Promise.all([
			db.curso.findMany({
				where,
				skip,
				take: limit,
				orderBy: { id: "asc" },
			}),
			db.curso.count({ where }),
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
    
    async findOne(cursoId: number) {
        return db.curso.findUnique({ where: { id: cursoId, activo: true }});
    }
    
    async findByName(nome: string) {
        return db.curso.findUnique({ where: { nome, activo: true }});
    }
    
    async create(data: CreateCursoDTO) {
        return await db.curso.create({
            data: {
                nome: data.nome,
                activo: data.activo
            }
        })
    }
    
    async update(cursoId: number, data: UpdateCursoDTO) {
         return await db.curso.update({
            where: { id: cursoId },
            data: {
                nome: data.nome,
                activo: data.activo
            }
        })
    }
    
    async softDelete(cursoId: number) {
        return await db.curso.update({
            where: { id: cursoId },
            data: { activo: false }
        })
    }

    async restore(cursoId: number) {
        return await db.curso.update({
            where: { id: cursoId },
            data: { activo: true }
        })
    }
}