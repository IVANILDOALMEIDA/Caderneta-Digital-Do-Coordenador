import { db } from "@/shared/infra/database";
 
export class CursoRepository {
    async findAll() {
         return db.curso.findMany({ where: { activo: true }});
    }
    
    async findOne(cursoId: number) {
        return db.curso.findUnique({ where: { id: cursoId, activo: true }});
    }
    
    async findByName(name: string) {
        return db.curso.findUnique({ where: { name, activo: true }});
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