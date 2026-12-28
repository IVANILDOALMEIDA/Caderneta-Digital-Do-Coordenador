-- CreateEnum
CREATE TYPE "MotivoRevogacao" AS ENUM ('TERMINO_SESSAO', 'PALAVRA_PASSE_ALTERADA', 'CONTA_DESACTIVADA', 'PERFIL_ALTERADO');

-- CreateTable
CREATE TABLE "sessao" (
    "id" SERIAL NOT NULL,
    "token_hash" TEXT NOT NULL,
    "utilizador_id" INTEGER NOT NULL,
    "expira_em" TIMESTAMPTZ(3) NOT NULL,
    "revogada_em" TIMESTAMPTZ(3),
    "motivo_revogacao" "MotivoRevogacao",

    CONSTRAINT "sessao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sessao_token_hash_key" ON "sessao"("token_hash");

-- CreateIndex
CREATE INDEX "sessao_utilizador_id_idx" ON "sessao"("utilizador_id");

-- AddForeignKey
ALTER TABLE "sessao" ADD CONSTRAINT "sessao_utilizador_id_fkey" FOREIGN KEY ("utilizador_id") REFERENCES "utilizador"("id") ON DELETE CASCADE ON UPDATE CASCADE;
