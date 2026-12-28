import { db } from "@/shared/infra/database";
import { CreateClasseDTO } from "../dto/create-classe.dto";
import { UpdateClasseDTO } from "../dto/update-classe.dto";
 
export class ClasseRepository {
    async findAll() {
         return db.classe.findMany({ where: { activo: true }});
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