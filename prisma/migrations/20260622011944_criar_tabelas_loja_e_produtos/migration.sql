-- CreateTable
CREATE TABLE "configuracoes_loja" (
    "id" SERIAL NOT NULL,
    "nome_loja" VARCHAR(255) NOT NULL,
    "caixa_padrao" JSONB NOT NULL,
    "logistica_padrao" JSONB NOT NULL,
    "template_descricao" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "configuracoes_loja_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produtos" (
    "id" SERIAL NOT NULL,
    "nome_curto" VARCHAR(120) NOT NULL,
    "preco" DOUBLE PRECISION NOT NULL,
    "estoque" INTEGER NOT NULL DEFAULT 99,
    "detalhes_peca" TEXT,
    "imagens" TEXT[],
    "shopee_item_id" BIGINT,
    "shopee_status" VARCHAR(50) NOT NULL DEFAULT 'PENDENTE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "produtos_pkey" PRIMARY KEY ("id")
);
