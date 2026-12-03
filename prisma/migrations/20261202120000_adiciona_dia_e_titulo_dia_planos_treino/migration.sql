-- AlterTable
ALTER TABLE `planos_treino_exercicios`
    ADD COLUMN `dia` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `titulo_dia` VARCHAR(100) NULL;

-- DropIndex
DROP INDEX `planos_treino_exercicios_planos_treino_id_exercicios_id_orde_key` ON `planos_treino_exercicios`;

-- CreateIndex
CREATE INDEX `planos_treino_exercicios_planos_treino_id_dia_idx` ON `planos_treino_exercicios`(`planos_treino_id`, `dia`);

-- CreateIndex
CREATE UNIQUE INDEX `planos_treino_exercicios_planos_treino_id_dia_exercicios_id__key` ON `planos_treino_exercicios`(`planos_treino_id`, `dia`, `exercicios_id`, `ordem`);
