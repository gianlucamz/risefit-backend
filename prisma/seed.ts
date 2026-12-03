import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import {
  PrismaClient,
  Cargo,
  ProductCategory,
} from '../src/generated/prisma/client.js';
import { seedProfissionais } from './seed-profissionais.js';
import { seedTreinosABCDE } from './seed-treinos.js';

if (!process.env.DATABASE_URL) {
  throw new Error('A variável de ambiente DATABASE_URL não foi definida.');
}

const url = new URL(process.env.DATABASE_URL);
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.slice(1),
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

const SALT_ROUNDS = 10;

async function main() {
  console.log('🌱 Iniciando o seed do banco de dados...\n');

  // ==========================================
  // 1. Seed de Planos da Academia
  // ==========================================
  console.log('📋 Povoando Planos...');

  const plansToSeed = [
    {
      id: 1,
      nome: 'Essencial',
      descricao: 'O plano ideal para quem está começando e quer cuidar da saúde.',
      preco: 99.9,
      duracaoMeses: 1,
      ativo: true,
    },
    {
      id: 2,
      nome: 'Personalizado',
      descricao: 'O plano completo para quem busca resultados com acompanhamento.',
      preco: 139.9,
      duracaoMeses: 1,
      ativo: true,
    },
    {
      id: 3,
      nome: 'Premium',
      descricao: 'A experiência completa para quem busca o máximo de resultado.',
      preco: 159.9,
      duracaoMeses: 1,
      ativo: true,
    },
  ];

  for (const plan of plansToSeed) {
    const existingPlan = await prisma.plan.findFirst({
      where: {
        OR: [{ id: plan.id }, { nome: plan.nome }],
      },
    });

    const targetId = existingPlan ? existingPlan.id : plan.id;

    const seededPlan = await prisma.plan.upsert({
      where: { id: targetId },
      update: {
        nome: plan.nome,
        descricao: plan.descricao,
        preco: plan.preco,
        duracaoMeses: plan.duracaoMeses,
        ativo: plan.ativo,
      },
      create: {
        id: plan.id,
        nome: plan.nome,
        descricao: plan.descricao,
        preco: plan.preco,
        duracaoMeses: plan.duracaoMeses,
        ativo: plan.ativo,
      },
    });

    console.log(
      `✅ Plano configurado: ${seededPlan.nome} [${seededPlan.duracaoMeses} mês(es) - R$ ${Number(seededPlan.preco).toFixed(2)}]`,
    );
  }

  // ==========================================
  // 2. Seed de Usuários
  // ==========================================
  console.log('\n👤 Povoando Usuários...');

  const defaultPassword = 'SenhaForte@123';
  const hashedPassword = await bcrypt.hash(defaultPassword, SALT_ROUNDS);

  const usersToSeed = [
    {
      nome: 'Administrador RiseFit',
      email: 'admin@risefit.com',
      senha: hashedPassword,
      dataNascimento: new Date('1990-01-15'),
      telefone: '11999998888',
      cargo: Cargo.ADMIN,
    },
    {
      nome: 'Carlos Aluno',
      email: 'carlos.aluno@risefit.com',
      senha: hashedPassword,
      dataNascimento: new Date('1998-06-22'),
      telefone: '11988887777',
      cargo: Cargo.ALUNO,
    },
    {
      nome: 'Mariana Personal',
      email: 'mariana.personal@risefit.com',
      senha: hashedPassword,
      dataNascimento: new Date('1993-11-04'),
      telefone: '11977776666',
      cargo: Cargo.PROFISSIONAL,
    },
  ];

  for (const user of usersToSeed) {
    const seededUser = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        nome: user.nome,
        senha: user.senha,
        dataNascimento: user.dataNascimento,
        telefone: user.telefone,
        cargo: user.cargo,
      },
      create: user,
    });

    console.log(`✅ Usuário configurado: ${seededUser.email} [${seededUser.cargo}]`);
  }

  // ==========================================
  // 3. Seed de Profissionais
  // ==========================================
  await seedProfissionais(prisma);

  // ==========================================
  // 4. Seed de Exercícios e Treinos ABCDE
  // ==========================================
  await seedTreinosABCDE(prisma);

  // ==========================================
  // 5. Seed de Produtos da Loja RiseFit (16 itens)
  // ==========================================
  console.log('\n🛒 Povoando Produtos da Loja...');

  const productsToSeed = [
    {
      id: 1,
      nome: 'Whey Protein Concentrado RiseFit 900g',
      descricao:
        'Proteína concentrada de rápida absorção com 24g de proteína por porção para recuperação e ganho de massa muscular.',
      categoria: ProductCategory.SUPLEMENTOS,
      preco: 129.9,
      estoque: 35,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Whey+Protein+900g',
      ativo: true,
    },
    {
      id: 2,
      nome: 'Creatina Monohidratada Pura 300g',
      descricao:
        'Creatina 100% pura micronizada para aumento de força, explosão muscular e desempenho nos treinos.',
      categoria: ProductCategory.SUPLEMENTOS,
      preco: 89.9,
      estoque: 50,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Creatina+300g',
      ativo: true,
    },
    {
      id: 3,
      nome: 'Pré-Treino Rise Energy 300g',
      descricao:
        'Fórmula com cafeína, beta-alanina e taurina para foco, energia e resistência durante treinos intensos.',
      categoria: ProductCategory.SUPLEMENTOS,
      preco: 109.9,
      estoque: 25,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Pre-Treino+300g',
      ativo: true,
    },
    {
      id: 4,
      nome: 'Coqueteleira Térmica RiseFit 600ml',
      descricao:
        'Coqueteleira resistente livre de BPA com misturador interno e tampa antivazamento.',
      categoria: ProductCategory.ACESSORIOS,
      preco: 39.9,
      estoque: 60,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Coqueteleira+600ml',
      ativo: true,
    },
    {
      id: 5,
      nome: 'Camiseta Dry-Fit Oficial RiseFit',
      descricao:
        'Tecido leve e respirável de secagem rápida para máxima mobilidade dentro e fora da academia.',
      categoria: ProductCategory.ROUPAS,
      preco: 74.9,
      estoque: 40,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Camiseta+Dry-Fit',
      ativo: true,
    },
    {
      id: 6,
      nome: 'Faixa Elástica Mini Band Kit (3 Intensidades)',
      descricao:
        'Kit com três faixas de resistência leve, média e forte ideal para mobilidade, aquecimento e treino funcional.',
      categoria: ProductCategory.ACESSORIOS,
      preco: 49.9,
      estoque: 30,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Mini+Band+Kit',
      ativo: true,
    },
    {
      id: 7,
      nome: 'BCAA 2:1:1 em Cápsulas 120un',
      descricao:
        'Aminoácidos de cadeia ramificada para suporte à recuperação muscular após treinos intensos.',
      categoria: ProductCategory.SUPLEMENTOS,
      preco: 64.9,
      estoque: 45,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=BCAA+120+Caps',
      ativo: true,
    },
    {
      id: 8,
      nome: 'Glutamina Micronizada Pura 300g',
      descricao:
        'L-glutamina pura para recuperação muscular e suporte ao sistema imunológico em rotinas pesadas.',
      categoria: ProductCategory.SUPLEMENTOS,
      preco: 79.9,
      estoque: 32,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Glutamina+300g',
      ativo: true,
    },
    {
      id: 9,
      nome: 'Multivitamínico Diário RiseFit 60 Cápsulas',
      descricao:
        'Blend completo de vitaminas e minerais essenciais para energia, imunidade e bem-estar diário.',
      categoria: ProductCategory.SUPLEMENTOS,
      preco: 54.9,
      estoque: 55,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Multivitaminico',
      ativo: true,
    },
    {
      id: 10,
      nome: 'Barra Proteica Caixa com 12 Unidades',
      descricao:
        'Snacks práticos ricos em proteínas e fibras para o pós-treino ou lanche rápido no dia a dia.',
      categoria: ProductCategory.SUPLEMENTOS,
      preco: 94.9,
      estoque: 28,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Barras+Proteicas',
      ativo: true,
    },
    {
      id: 11,
      nome: 'Regata Esportiva Performance Preta',
      descricao:
        'Modelagem cavada e tecido leve ideal para treinos de musculação e dias mais quentes.',
      categoria: ProductCategory.ROUPAS,
      preco: 69.9,
      estoque: 38,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Regata+Performance',
      ativo: true,
    },
    {
      id: 12,
      nome: 'Bermuda Treino Masculina com Bolsos',
      descricao:
        'Bermuda flexível com cós ajustável e bolsos funcionais para liberdade de movimento.',
      categoria: ProductCategory.ROUPAS,
      preco: 84.9,
      estoque: 24,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Bermuda+Treino',
      ativo: true,
    },
    {
      id: 13,
      nome: 'Straps de Pegada Acolchoados (Par)',
      descricao:
        'Faixas de elevação com apoio acolchoado para exercícios de puxada, remada e levantamento terra.',
      categoria: ProductCategory.ACESSORIOS,
      preco: 44.9,
      estoque: 34,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Straps+Pegada',
      ativo: true,
    },
    {
      id: 14,
      nome: 'Corda de Pular Velocidade Cabo de Aço',
      descricao:
        'Corda ajustável com rolamentos rápidos para cardio, agilidade e condicionamento físico.',
      categoria: ProductCategory.ACESSORIOS,
      preco: 34.9,
      estoque: 42,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Corda+de+Pular',
      ativo: true,
    },
    {
      id: 15,
      nome: 'Rolo de Liberação Miofascial 33cm',
      descricao:
        'Foam roller texturizado para massagem muscular, alívio de tensões e mobilidade.',
      categoria: ProductCategory.ACESSORIOS,
      preco: 69.9,
      estoque: 20,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Rolo+Miofascial',
      ativo: true,
    },
    {
      id: 16,
      nome: 'Mochila Esportiva RiseFit 35L',
      descricao:
        'Mochila espaçosa com compartimento para calçados e itens de treino para levar tudo com organização.',
      categoria: ProductCategory.BOLSAS_E_MOCHILAS,
      preco: 159.9,
      estoque: 18,
      urlImagem: 'https://placehold.co/600x600/18181b/ffffff?text=Mochila+35L',
      ativo: true,
    },
  ];

  for (const product of productsToSeed) {
    const existingProduct = await prisma.product.findFirst({
      where: {
        OR: [{ id: product.id }, { nome: product.nome }],
      },
    });

    const targetId = existingProduct ? existingProduct.id : product.id;

    const seededProduct = await prisma.product.upsert({
      where: { id: targetId },
      update: {
        nome: product.nome,
        descricao: product.descricao,
        categoria: product.categoria,
        preco: product.preco,
        estoque: product.estoque,
        urlImagem: product.urlImagem,
        ativo: product.ativo,
      },
      create: {
        id: product.id,
        nome: product.nome,
        descricao: product.descricao,
        categoria: product.categoria,
        preco: product.preco,
        estoque: product.estoque,
        urlImagem: product.urlImagem,
        ativo: product.ativo,
      },
    });

    console.log(
      `✅ Produto configurado: ${seededProduct.nome} [${seededProduct.categoria} | R$ ${Number(seededProduct.preco).toFixed(2)} | Estoque: ${seededProduct.estoque}]`,
    );
  }

  console.log('\n✨ Seed finalizado com sucesso!');
}

main()
  .catch((error) => {
    console.error('❌ Erro durante a execução do seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });