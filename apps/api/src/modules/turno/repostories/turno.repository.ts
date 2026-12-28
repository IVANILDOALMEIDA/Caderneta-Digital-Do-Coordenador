import { db } from "@/shared/infra/database";
 
export class TurnoRepository {
    async findAll() {
         return db.turno.findMany({ where: { activo: true }});
    }
    
    async findOne(turnoId: number) {
        return db.turno.findUnique({ where: { id: turnoId, activo: true }});
    }
    
    async findByName(name: string) {
        return db.turno.findUnique({ where: { name, activo: true }});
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