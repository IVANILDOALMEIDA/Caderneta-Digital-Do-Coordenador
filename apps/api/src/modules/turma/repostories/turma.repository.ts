import { db } from "@/shared/infra/database";
import { CreateTurmaDTO } from "../dto/create-turma.dto";
import { UpdateTurmaDTO } from "../dto/update-turma.dto";
 
export class TurmaRepository {
    async findAll() {
         return db.turma.findMany({
            where: { activo: true }
         });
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