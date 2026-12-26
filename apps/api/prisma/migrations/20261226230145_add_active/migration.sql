/*
  Warnings:

  - Added the required column `activo` to the `classe` table without a default value. This is not possible if the table is not empty.
  - Added the required column `activo` to the `curso` table without a default value. This is not possible if the table is not empty.
  - Added the required column `activo` to the `encarregado` table without a default value. This is not possible if the table is not empty.
  - Added the required column `activo` to the `turma` table without a default value. This is not possible if the table is not empty.
  - Added the required column `activo` to the `turno` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "classe" ADD COLUMN     "activo" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "curso" ADD COLUMN     "activo" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "encarregado" ADD COLUMN     "activo" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "turma" ADD COLUMN     "activo" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "turno" ADD COLUMN     "activo" BOOLEAN NOT NULL;
