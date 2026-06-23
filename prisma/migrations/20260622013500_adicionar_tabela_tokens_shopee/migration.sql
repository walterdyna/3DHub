/*
  Warnings:

  - A unique constraint covering the columns `[shop_id]` on the table `configuracoes_loja` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `shop_id` to the `configuracoes_loja` table without a default value. This is not possible if the table is not empty.
  - Added the required column `shop_id` to the `produtos` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "configuracoes_loja" ADD COLUMN     "shop_id" BIGINT NOT NULL;

-- AlterTable
ALTER TABLE "produtos" ADD COLUMN     "shop_id" BIGINT NOT NULL;

-- CreateTable
CREATE TABLE "tokens_shopee" (
    "id" SERIAL NOT NULL,
    "shop_id" BIGINT NOT NULL,
    "access_token" TEXT NOT NULL,
    "refresh_token" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tokens_shopee_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tokens_shopee_shop_id_key" ON "tokens_shopee"("shop_id");

-- CreateIndex
CREATE UNIQUE INDEX "configuracoes_loja_shop_id_key" ON "configuracoes_loja"("shop_id");
