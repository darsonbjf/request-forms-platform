import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

const demoCatalog = {
  unidades: ['Atendimento Central', 'Operacoes Digitais', 'Gestao de Pessoas'],
  cargos: ['Analista de TI', 'Gestor de Unidade', 'Operador de Atendimento'],
  sistemas: ['Portal de Servicos', 'Assinador Digital', 'Gestao Interna'],
  servicos: ['Acesso ao Sistema', 'Alteracao de Perfil', 'Emissao de Certidao'],
  tiposArquivo: ['SELFIE', 'AUTHORIZATION_DOCUMENT', 'CERTIFICATE'],
};

const demoRequirements = [
  {
    cargo: 'Gestor de Unidade',
    sistema: 'Assinador Digital',
    servico: 'Emissao de Certidao',
    arquivos: ['AUTHORIZATION_DOCUMENT'],
  },
  {
    cargo: 'Analista de TI',
    sistema: 'Gestao Interna',
    servico: 'Alteracao de Perfil',
    arquivos: ['SELFIE'],
  },
  {
    cargo: 'Operador de Atendimento',
    sistema: 'Portal de Servicos',
    servico: 'Acesso ao Sistema',
    arquivos: ['CERTIFICATE'],
  },
];

async function findOrCreate(model, field, value) {
  const existing = await prisma[model].findFirst({
    where: { [field]: value },
  });

  if (existing) {
    return existing;
  }

  return prisma[model].create({
    data: { [field]: value },
  });
}

async function findOrCreateSistemaServico({ sistemaId, servicoId, cargoId }) {
  const existing = await prisma.sistemasServico.findFirst({
    where: { sistemaId, servicoId, cargoId },
  });

  if (existing) {
    return existing;
  }

  return prisma.sistemasServico.create({
    data: { sistemaId, servicoId, cargoId },
  });
}

async function findOrCreateArquivoRequirement({ sistemasServicosId, arquivoId }) {
  const existing = await prisma.sistemasServicosArquivo.findFirst({
    where: { sistemasServicosId, arquivoId },
  });

  if (existing) {
    return existing;
  }

  return prisma.sistemasServicosArquivo.create({
    data: { sistemasServicosId, arquivoId },
  });
}

async function seedAdminUser() {
  const senhaAdmin = process.env.ADMIN_PASSWORD;

  if (!senhaAdmin) {
    console.warn('ADMIN_PASSWORD nao definida. Seed administrativo ignorado.');
    return;
  }

  const passwordHash = await bcrypt.hash(senhaAdmin, 10);
  const admin = await prisma.usuario.upsert({
    where: { username: 'admin' },
    update: {
      passwordHash,
      status: true,
      nivelPermissao: 'administrador',
    },
    create: {
      username: 'admin',
      passwordHash,
      cpf: '000.000.000-01',
      nome: 'Administrador Demo',
      status: true,
      nivelPermissao: 'administrador',
    },
  });

  console.log(`Usuario admin disponivel: ${admin.username}`);
}

async function seedDemoData() {
  const seedDemo = process.env.SEED_DEMO_DATA !== 'false';

  if (!seedDemo) {
    console.log('SEED_DEMO_DATA=false; seed de catalogos demonstrativos ignorado.');
    return;
  }

  const unidades = await Promise.all(
    demoCatalog.unidades.map((unidade) => findOrCreate('unidade', 'unidade', unidade)),
  );
  const cargos = await Promise.all(
    demoCatalog.cargos.map((cargo) => findOrCreate('cargo', 'cargo', cargo)),
  );
  const sistemas = await Promise.all(
    demoCatalog.sistemas.map((sistema) => findOrCreate('sistema', 'sistema', sistema)),
  );
  const servicos = await Promise.all(
    demoCatalog.servicos.map((servico) => findOrCreate('servico', 'servico', servico)),
  );
  const tiposArquivo = await Promise.all(
    demoCatalog.tiposArquivo.map((arquivo) => findOrCreate('tipoArquivo', 'arquivo', arquivo)),
  );

  for (const cargo of cargos) {
    for (const sistema of sistemas) {
      for (const servico of servicos) {
        await findOrCreateSistemaServico({
          sistemaId: sistema.id,
          servicoId: servico.id,
          cargoId: cargo.id,
        });
      }
    }
  }

  const cargoByName = new Map(cargos.map((cargo) => [cargo.cargo, cargo]));
  const sistemaByName = new Map(sistemas.map((sistema) => [sistema.sistema, sistema]));
  const servicoByName = new Map(servicos.map((servico) => [servico.servico, servico]));
  const arquivoByName = new Map(tiposArquivo.map((tipoArquivo) => [tipoArquivo.arquivo, tipoArquivo]));

  for (const requirement of demoRequirements) {
    const sistemasServico = await findOrCreateSistemaServico({
      cargoId: cargoByName.get(requirement.cargo).id,
      sistemaId: sistemaByName.get(requirement.sistema).id,
      servicoId: servicoByName.get(requirement.servico).id,
    });

    for (const arquivo of requirement.arquivos) {
      await findOrCreateArquivoRequirement({
        sistemasServicosId: sistemasServico.id,
        arquivoId: arquivoByName.get(arquivo).id,
      });
    }
  }

  console.log(
    `Catalogo demo disponivel: ${unidades.length} unidades, ${cargos.length} cargos, ${sistemas.length} sistemas e ${servicos.length} servicos.`,
  );
}

async function main() {
  await seedDemoData();
  await seedAdminUser();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
