-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "forms";

-- CreateTable
CREATE TABLE "forms"."Unidade" (
    "id" SERIAL NOT NULL,
    "unidade" VARCHAR(100) NOT NULL,

    CONSTRAINT "Unidade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."Cargo" (
    "id" SERIAL NOT NULL,
    "cargo" VARCHAR(40),

    CONSTRAINT "Cargo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."Sistema" (
    "id" SERIAL NOT NULL,
    "sistema" VARCHAR(100) NOT NULL,

    CONSTRAINT "Sistema_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."Servico" (
    "id" SERIAL NOT NULL,
    "servico" VARCHAR(100) NOT NULL,

    CONSTRAINT "Servico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."TipoArquivo" (
    "id" SERIAL NOT NULL,
    "arquivo" TEXT NOT NULL,

    CONSTRAINT "TipoArquivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."SistemasServico" (
    "id" SERIAL NOT NULL,
    "sistemaID" INTEGER,
    "servicoID" INTEGER,
    "cargoID" INTEGER,

    CONSTRAINT "SistemasServico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."SistemasServicosArquivo" (
    "id" SERIAL NOT NULL,
    "sistemas_servicosID" INTEGER,
    "arquivoID" INTEGER,

    CONSTRAINT "SistemasServicosArquivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."Anexo" (
    "id" SERIAL NOT NULL,
    "anexo" TEXT NOT NULL,
    "filename" VARCHAR(500) NOT NULL,
    "mimetype" VARCHAR(500),
    "size" INTEGER,
    "anexo2" TEXT,
    "filename2" VARCHAR(500),
    "mimetype2" VARCHAR(500),
    "size2" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Anexo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."Pessoa" (
    "id" SERIAL NOT NULL,
    "cpf" VARCHAR(14) NOT NULL,
    "nomeCompleto" VARCHAR(200) NOT NULL,
    "dataNascimento" TIMESTAMP(3) NOT NULL,
    "emailPessoal" VARCHAR(150),
    "emailFuncional" VARCHAR(150) NOT NULL,
    "matricula" VARCHAR(8) NOT NULL,
    "contato" VARCHAR(17),
    "observacao" VARCHAR(100),
    "unidadeId" INTEGER,
    "cargoId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pessoa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."requisicoes" (
    "id" SERIAL NOT NULL,
    "cpf" VARCHAR(14) NOT NULL,
    "nomeCompleto" VARCHAR(200) NOT NULL,
    "dataNascimento" TIMESTAMP(3) NOT NULL,
    "matricula" VARCHAR(8) NOT NULL,
    "emailPessoal" VARCHAR(150),
    "emailFuncional" VARCHAR(150) NOT NULL,
    "contato" VARCHAR(17),
    "observacao" VARCHAR(100),
    "unidadeId" INTEGER,
    "cargoId" INTEGER,
    "sistema_servicoID" INTEGER NOT NULL,
    "anexoID" INTEGER,
    "anexo2ID" INTEGER,
    "chamadoID" INTEGER,
    "data_solicitacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ipAddress" TEXT DEFAULT '',

    CONSTRAINT "requisicoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forms"."Usuario" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(30) NOT NULL,
    "passwordHash" VARCHAR(60) NOT NULL,
    "cpf" VARCHAR(14) NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "nivelPermissao" TEXT NOT NULL DEFAULT 'moderador',

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pessoa_cpf_key" ON "forms"."Pessoa"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Pessoa_matricula_key" ON "forms"."Pessoa"("matricula");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_username_key" ON "forms"."Usuario"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_cpf_key" ON "forms"."Usuario"("cpf");

-- AddForeignKey
ALTER TABLE "forms"."SistemasServico" ADD CONSTRAINT "SistemasServico_sistemaID_fkey" FOREIGN KEY ("sistemaID") REFERENCES "forms"."Sistema"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."SistemasServico" ADD CONSTRAINT "SistemasServico_servicoID_fkey" FOREIGN KEY ("servicoID") REFERENCES "forms"."Servico"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."SistemasServico" ADD CONSTRAINT "SistemasServico_cargoID_fkey" FOREIGN KEY ("cargoID") REFERENCES "forms"."Cargo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."SistemasServicosArquivo" ADD CONSTRAINT "SistemasServicosArquivo_sistemas_servicosID_fkey" FOREIGN KEY ("sistemas_servicosID") REFERENCES "forms"."SistemasServico"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."SistemasServicosArquivo" ADD CONSTRAINT "SistemasServicosArquivo_arquivoID_fkey" FOREIGN KEY ("arquivoID") REFERENCES "forms"."TipoArquivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."Pessoa" ADD CONSTRAINT "Pessoa_unidadeId_fkey" FOREIGN KEY ("unidadeId") REFERENCES "forms"."Unidade"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."Pessoa" ADD CONSTRAINT "Pessoa_cargoId_fkey" FOREIGN KEY ("cargoId") REFERENCES "forms"."Cargo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."requisicoes" ADD CONSTRAINT "requisicoes_unidadeId_fkey" FOREIGN KEY ("unidadeId") REFERENCES "forms"."Unidade"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."requisicoes" ADD CONSTRAINT "requisicoes_cargoId_fkey" FOREIGN KEY ("cargoId") REFERENCES "forms"."Cargo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."requisicoes" ADD CONSTRAINT "requisicoes_sistema_servicoID_fkey" FOREIGN KEY ("sistema_servicoID") REFERENCES "forms"."SistemasServico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."requisicoes" ADD CONSTRAINT "requisicoes_anexoID_fkey" FOREIGN KEY ("anexoID") REFERENCES "forms"."Anexo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms"."requisicoes" ADD CONSTRAINT "requisicoes_anexo2ID_fkey" FOREIGN KEY ("anexo2ID") REFERENCES "forms"."Anexo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

