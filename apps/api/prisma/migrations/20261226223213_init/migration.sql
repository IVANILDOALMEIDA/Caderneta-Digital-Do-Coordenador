-- CreateEnum
CREATE TYPE "Perfil" AS ENUM ('ADMINISTRADOR', 'COORDENADOR', 'DIRECCAO');

-- CreateEnum
CREATE TYPE "Gravidade" AS ENUM ('LEVE', 'MODERADA', 'GRAVE');

-- CreateEnum
CREATE TYPE "EstadoMedida" AS ENUM ('PENDENTE', 'EM_CURSO', 'CUMPRIDA', 'NAO_CUMPRIDA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "TipoParticipante" AS ENUM ('TESTEMUNHA', 'INTERVENIENTE');

-- CreateEnum
CREATE TYPE "FuncaoParticipante" AS ENUM ('PROFESSOR', 'FUNCIONARIO', 'ALUNO', 'OUTRO');

-- CreateEnum
CREATE TYPE "MeioContacto" AS ENUM ('TELEFONE', 'PRESENCIAL', 'MENSAGEM');

-- CreateEnum
CREATE TYPE "TipoNotificacao" AS ENUM ('REUNIAO', 'MEDIDA');

-- CreateEnum
CREATE TYPE "AccaoAuditoria" AS ENUM ('CRIAR', 'ALTERAR', 'ANULAR');

-- CreateEnum
CREATE TYPE "EntidadeAuditada" AS ENUM ('OCORRENCIA', 'MEDIDA');

-- CreateTable
CREATE TABLE "utilizador" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "identificador" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "perfil" "Perfil" NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "turnoId" INTEGER,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "utilizador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turno" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "turno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "curso" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "curso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "classe" (
    "id" SERIAL NOT NULL,
    "designacao" TEXT NOT NULL,

    CONSTRAINT "classe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turma" (
    "id" SERIAL NOT NULL,
    "designacao" TEXT NOT NULL,
    "anoLectivo" TEXT NOT NULL,
    "turnoId" INTEGER NOT NULL,
    "cursoId" INTEGER NOT NULL,
    "classeId" INTEGER NOT NULL,

    CONSTRAINT "turma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aluno" (
    "id" SERIAL NOT NULL,
    "numeroProcesso" TEXT NOT NULL,
    "nomeCompleto" TEXT NOT NULL,
    "dataNascimento" DATE NOT NULL,
    "turmaId" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "aluno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "encarregado" (
    "id" SERIAL NOT NULL,
    "nomeCompleto" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "encarregado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aluno_encarregado" (
    "id" SERIAL NOT NULL,
    "alunoId" INTEGER NOT NULL,
    "encarregadoId" INTEGER NOT NULL,
    "parentesco" TEXT NOT NULL,

    CONSTRAINT "aluno_encarregado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categoria_ocorrencia" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "categoria_ocorrencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ocorrencia" (
    "id" SERIAL NOT NULL,
    "dataHora" TIMESTAMP(3) NOT NULL,
    "local" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "gravidade" "Gravidade" NOT NULL,
    "categoriaId" INTEGER NOT NULL,
    "turnoId" INTEGER NOT NULL,
    "registadaPorId" INTEGER NOT NULL,
    "anulada" BOOLEAN NOT NULL DEFAULT false,
    "anuladaEm" TIMESTAMP(3),
    "motivoAnulacao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ocorrencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ocorrencia_aluno" (
    "id" SERIAL NOT NULL,
    "ocorrenciaId" INTEGER NOT NULL,
    "alunoId" INTEGER NOT NULL,
    "observacao" TEXT,

    CONSTRAINT "ocorrencia_aluno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "participante" (
    "id" SERIAL NOT NULL,
    "ocorrenciaId" INTEGER NOT NULL,
    "tipo" "TipoParticipante" NOT NULL,
    "nome" TEXT NOT NULL,
    "funcao" "FuncaoParticipante" NOT NULL,
    "nota" TEXT,
    "alunoId" INTEGER,

    CONSTRAINT "participante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipo_medida" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tipo_medida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medida" (
    "id" SERIAL NOT NULL,
    "ocorrenciaAlunoId" INTEGER NOT NULL,
    "tipoMedidaId" INTEGER NOT NULL,
    "descricao" TEXT NOT NULL,
    "dataAplicacao" DATE NOT NULL,
    "prazo" DATE,
    "estado" "EstadoMedida" NOT NULL DEFAULT 'PENDENTE',
    "registadaPorId" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "medida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historico_estado_medida" (
    "id" SERIAL NOT NULL,
    "medidaId" INTEGER NOT NULL,
    "estadoAnterior" "EstadoMedida",
    "estadoNovo" "EstadoMedida" NOT NULL,
    "alteradoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "alteradoPorId" INTEGER NOT NULL,
    "nota" TEXT,

    CONSTRAINT "historico_estado_medida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacto_encarregado" (
    "id" SERIAL NOT NULL,
    "alunoEncarregadoId" INTEGER NOT NULL,
    "ocorrenciaId" INTEGER,
    "dataHora" TIMESTAMP(3) NOT NULL,
    "meio" "MeioContacto" NOT NULL,
    "resumo" TEXT NOT NULL,
    "registadoPorId" INTEGER NOT NULL,

    CONSTRAINT "contacto_encarregado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reuniao" (
    "id" SERIAL NOT NULL,
    "dataHora" TIMESTAMP(3) NOT NULL,
    "local" TEXT,
    "assunto" TEXT NOT NULL,
    "participantes" TEXT,
    "alunoId" INTEGER,
    "encarregadoId" INTEGER,
    "agendadaPorId" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reuniao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notificacao" (
    "id" SERIAL NOT NULL,
    "utilizadorId" INTEGER NOT NULL,
    "tipo" "TipoNotificacao" NOT NULL,
    "mensagem" TEXT NOT NULL,
    "lembrarEm" TIMESTAMP(3) NOT NULL,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "lidaEm" TIMESTAMP(3),
    "reuniaoId" INTEGER,
    "medidaId" INTEGER,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notificacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "registo_auditoria" (
    "id" SERIAL NOT NULL,
    "utilizadorId" INTEGER NOT NULL,
    "accao" "AccaoAuditoria" NOT NULL,
    "entidade" "EntidadeAuditada" NOT NULL,
    "entidadeId" INTEGER NOT NULL,
    "dataHora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "detalhes" JSONB,

    CONSTRAINT "registo_auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilizador_identificador_key" ON "utilizador"("identificador");

-- CreateIndex
CREATE INDEX "utilizador_turnoId_idx" ON "utilizador"("turnoId");

-- CreateIndex
CREATE UNIQUE INDEX "turno_nome_key" ON "turno"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "curso_nome_key" ON "curso"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "classe_designacao_key" ON "classe"("designacao");

-- CreateIndex
CREATE INDEX "turma_cursoId_idx" ON "turma"("cursoId");

-- CreateIndex
CREATE INDEX "turma_classeId_idx" ON "turma"("classeId");

-- CreateIndex
CREATE UNIQUE INDEX "turma_designacao_anoLectivo_turnoId_cursoId_classeId_key" ON "turma"("designacao", "anoLectivo", "turnoId", "cursoId", "classeId");

-- CreateIndex
CREATE UNIQUE INDEX "aluno_numeroProcesso_key" ON "aluno"("numeroProcesso");

-- CreateIndex
CREATE INDEX "aluno_turmaId_idx" ON "aluno"("turmaId");

-- CreateIndex
CREATE INDEX "aluno_nomeCompleto_idx" ON "aluno"("nomeCompleto");

-- CreateIndex
CREATE INDEX "aluno_encarregado_encarregadoId_idx" ON "aluno_encarregado"("encarregadoId");

-- CreateIndex
CREATE UNIQUE INDEX "aluno_encarregado_alunoId_encarregadoId_key" ON "aluno_encarregado"("alunoId", "encarregadoId");

-- CreateIndex
CREATE UNIQUE INDEX "categoria_ocorrencia_nome_key" ON "categoria_ocorrencia"("nome");

-- CreateIndex
CREATE INDEX "ocorrencia_dataHora_idx" ON "ocorrencia"("dataHora");

-- CreateIndex
CREATE INDEX "ocorrencia_categoriaId_idx" ON "ocorrencia"("categoriaId");

-- CreateIndex
CREATE INDEX "ocorrencia_turnoId_idx" ON "ocorrencia"("turnoId");

-- CreateIndex
CREATE INDEX "ocorrencia_registadaPorId_idx" ON "ocorrencia"("registadaPorId");

-- CreateIndex
CREATE INDEX "ocorrencia_aluno_alunoId_idx" ON "ocorrencia_aluno"("alunoId");

-- CreateIndex
CREATE UNIQUE INDEX "ocorrencia_aluno_ocorrenciaId_alunoId_key" ON "ocorrencia_aluno"("ocorrenciaId", "alunoId");

-- CreateIndex
CREATE INDEX "participante_ocorrenciaId_idx" ON "participante"("ocorrenciaId");

-- CreateIndex
CREATE INDEX "participante_alunoId_idx" ON "participante"("alunoId");

-- CreateIndex
CREATE UNIQUE INDEX "tipo_medida_nome_key" ON "tipo_medida"("nome");

-- CreateIndex
CREATE INDEX "medida_ocorrenciaAlunoId_idx" ON "medida"("ocorrenciaAlunoId");

-- CreateIndex
CREATE INDEX "medida_tipoMedidaId_idx" ON "medida"("tipoMedidaId");

-- CreateIndex
CREATE INDEX "medida_estado_idx" ON "medida"("estado");

-- CreateIndex
CREATE INDEX "medida_prazo_idx" ON "medida"("prazo");

-- CreateIndex
CREATE INDEX "historico_estado_medida_medidaId_idx" ON "historico_estado_medida"("medidaId");

-- CreateIndex
CREATE INDEX "historico_estado_medida_alteradoPorId_idx" ON "historico_estado_medida"("alteradoPorId");

-- CreateIndex
CREATE INDEX "contacto_encarregado_alunoEncarregadoId_idx" ON "contacto_encarregado"("alunoEncarregadoId");

-- CreateIndex
CREATE INDEX "contacto_encarregado_ocorrenciaId_idx" ON "contacto_encarregado"("ocorrenciaId");

-- CreateIndex
CREATE INDEX "contacto_encarregado_registadoPorId_idx" ON "contacto_encarregado"("registadoPorId");

-- CreateIndex
CREATE INDEX "reuniao_dataHora_idx" ON "reuniao"("dataHora");

-- CreateIndex
CREATE INDEX "reuniao_alunoId_idx" ON "reuniao"("alunoId");

-- CreateIndex
CREATE INDEX "reuniao_encarregadoId_idx" ON "reuniao"("encarregadoId");

-- CreateIndex
CREATE INDEX "reuniao_agendadaPorId_idx" ON "reuniao"("agendadaPorId");

-- CreateIndex
CREATE INDEX "notificacao_utilizadorId_lida_idx" ON "notificacao"("utilizadorId", "lida");

-- CreateIndex
CREATE INDEX "notificacao_reuniaoId_idx" ON "notificacao"("reuniaoId");

-- CreateIndex
CREATE INDEX "notificacao_medidaId_idx" ON "notificacao"("medidaId");

-- CreateIndex
CREATE INDEX "registo_auditoria_utilizadorId_idx" ON "registo_auditoria"("utilizadorId");

-- CreateIndex
CREATE INDEX "registo_auditoria_entidade_entidadeId_idx" ON "registo_auditoria"("entidade", "entidadeId");

-- AddForeignKey
ALTER TABLE "utilizador" ADD CONSTRAINT "utilizador_turnoId_fkey" FOREIGN KEY ("turnoId") REFERENCES "turno"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turma" ADD CONSTRAINT "turma_turnoId_fkey" FOREIGN KEY ("turnoId") REFERENCES "turno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turma" ADD CONSTRAINT "turma_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "curso"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turma" ADD CONSTRAINT "turma_classeId_fkey" FOREIGN KEY ("classeId") REFERENCES "classe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aluno" ADD CONSTRAINT "aluno_turmaId_fkey" FOREIGN KEY ("turmaId") REFERENCES "turma"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aluno_encarregado" ADD CONSTRAINT "aluno_encarregado_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "aluno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aluno_encarregado" ADD CONSTRAINT "aluno_encarregado_encarregadoId_fkey" FOREIGN KEY ("encarregadoId") REFERENCES "encarregado"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ocorrencia" ADD CONSTRAINT "ocorrencia_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "categoria_ocorrencia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ocorrencia" ADD CONSTRAINT "ocorrencia_turnoId_fkey" FOREIGN KEY ("turnoId") REFERENCES "turno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ocorrencia" ADD CONSTRAINT "ocorrencia_registadaPorId_fkey" FOREIGN KEY ("registadaPorId") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ocorrencia_aluno" ADD CONSTRAINT "ocorrencia_aluno_ocorrenciaId_fkey" FOREIGN KEY ("ocorrenciaId") REFERENCES "ocorrencia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ocorrencia_aluno" ADD CONSTRAINT "ocorrencia_aluno_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "aluno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participante" ADD CONSTRAINT "participante_ocorrenciaId_fkey" FOREIGN KEY ("ocorrenciaId") REFERENCES "ocorrencia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participante" ADD CONSTRAINT "participante_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "aluno"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medida" ADD CONSTRAINT "medida_ocorrenciaAlunoId_fkey" FOREIGN KEY ("ocorrenciaAlunoId") REFERENCES "ocorrencia_aluno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medida" ADD CONSTRAINT "medida_tipoMedidaId_fkey" FOREIGN KEY ("tipoMedidaId") REFERENCES "tipo_medida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medida" ADD CONSTRAINT "medida_registadaPorId_fkey" FOREIGN KEY ("registadaPorId") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico_estado_medida" ADD CONSTRAINT "historico_estado_medida_medidaId_fkey" FOREIGN KEY ("medidaId") REFERENCES "medida"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico_estado_medida" ADD CONSTRAINT "historico_estado_medida_alteradoPorId_fkey" FOREIGN KEY ("alteradoPorId") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contacto_encarregado" ADD CONSTRAINT "contacto_encarregado_alunoEncarregadoId_fkey" FOREIGN KEY ("alunoEncarregadoId") REFERENCES "aluno_encarregado"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contacto_encarregado" ADD CONSTRAINT "contacto_encarregado_ocorrenciaId_fkey" FOREIGN KEY ("ocorrenciaId") REFERENCES "ocorrencia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contacto_encarregado" ADD CONSTRAINT "contacto_encarregado_registadoPorId_fkey" FOREIGN KEY ("registadoPorId") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reuniao" ADD CONSTRAINT "reuniao_alunoId_fkey" FOREIGN KEY ("alunoId") REFERENCES "aluno"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reuniao" ADD CONSTRAINT "reuniao_encarregadoId_fkey" FOREIGN KEY ("encarregadoId") REFERENCES "encarregado"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reuniao" ADD CONSTRAINT "reuniao_agendadaPorId_fkey" FOREIGN KEY ("agendadaPorId") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificacao" ADD CONSTRAINT "notificacao_utilizadorId_fkey" FOREIGN KEY ("utilizadorId") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificacao" ADD CONSTRAINT "notificacao_reuniaoId_fkey" FOREIGN KEY ("reuniaoId") REFERENCES "reuniao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificacao" ADD CONSTRAINT "notificacao_medidaId_fkey" FOREIGN KEY ("medidaId") REFERENCES "medida"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registo_auditoria" ADD CONSTRAINT "registo_auditoria_utilizadorId_fkey" FOREIGN KEY ("utilizadorId") REFERENCES "utilizador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
