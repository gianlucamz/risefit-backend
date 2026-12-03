import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import {
  Cargo,
  ExerciseLevel,
  PrismaClient,
} from '../src/generated/prisma/client.js';

const SALT_ROUNDS = 10;

interface ExercicioTreinoSeed {
  nome: string;
  grupoMuscular: string;
  nivel: ExerciseLevel;
  descricao: string;
  passoAPasso: string;
  errosComuns: string;
  series: number;
  repeticoes: string;
  descansoSeg: number;
  observacoes: string;
}

interface DiaTreinoSeed {
  dia: number;
  tituloDia: string;
  descricao: string;
  exercicios: ExercicioTreinoSeed[];
}

const NOME_PLANO_ABCDE = 'Plano de Treino Semanal — 5 Dias (ABCDE)';
const DESCRICAO_PLANO_ABCDE =
  'Plano de treino estruturado em 5 dias (5 exercícios por dia) com foco em força e hipertrofia.';

const DIAS_TREINO_ABCDE: DiaTreinoSeed[] = [
  {
    dia: 1,
    tituloDia: 'Peitoral e Tríceps',
    descricao:
      'Divisão ABCDE (Dia 1): foco em força e hipertrofia de peitoral e tríceps.',
    exercicios: [
      {
        nome: 'Supino reto com barra',
        grupoMuscular: 'Peitoral',
        nivel: ExerciseLevel.INTERMEDIARIO,
        descricao:
          'Exercício composto principal para desenvolvimento de força e massa do peitoral maior, deltoide anterior e tríceps.',
        passoAPasso:
          'Deite-se no banco plano com os pés firmes no chão, retraia as escápulas, segure a barra pouco além da largura dos ombros, desça controladamente até a linha média do peito e empurre de volta até estender os braços.',
        errosComuns:
          'Abrir excessivamente os cotovelos, tirar o quadril do banco ou quicar a barra no peito.',
        series: 4,
        repeticoes: '8 a 10',
        descansoSeg: 90,
        observacoes: 'Escápulas retraídas e pés firmes no chão',
      },
      {
        nome: 'Supino inclinado com halteres',
        grupoMuscular: 'Peitoral',
        nivel: ExerciseLevel.INTERMEDIARIO,
        descricao:
          'Variação com halteres em banco inclinado voltada à porção clavicular (superior) do peitoral.',
        passoAPasso:
          'Ajuste o banco entre 30° e 45°, posicione os halteres na altura do peito com punhos neutros, empurre para cima aproximando os halteres sem bater e retorne de forma controlada.',
        errosComuns:
          'Inclinar o banco em excesso sobrecarregando os ombros ou perder a retração escapular.',
        series: 3,
        repeticoes: '10 a 12',
        descansoSeg: 75,
        observacoes: 'Banco inclinado a 30°–45°',
      },
      {
        nome: 'Crucifixo na máquina (Peck Deck)',
        grupoMuscular: 'Peitoral',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Exercício isolado guiado para adução horizontal e alongamento controlado das fibras peitorais.',
        passoAPasso:
          'Ajuste o assento para alinhar os braços com o meio do peito, mantenha cotovelos levemente flexionados, feche os braços à frente contraindo o peitoral e controle a volta.',
        errosComuns:
          'Encolher os ombros para cima ou soltar o peso rapidamente na fase excêntrica.',
        series: 3,
        repeticoes: '12 a 15',
        descansoSeg: 60,
        observacoes: 'Controlar a fase excêntrica por 2 segundos',
      },
      {
        nome: 'Tríceps pulley com corda',
        grupoMuscular: 'Tríceps',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Extensão de cotovelos na polia alta com corda para trabalhar as três cabeças do tríceps.',
        passoAPasso:
          'Em pé diante da polia alta, incline levemente o tronco, fixe os cotovelos ao lado do corpo, empurre a corda para baixo abrindo as pontas no final e retorne até cerca de 90°.',
        errosComuns:
          'Movimentar os ombros e cotovelos para frente e para trás usando impulso do tronco.',
        series: 3,
        repeticoes: '10 a 12',
        descansoSeg: 60,
        observacoes: 'Cotovelos fixos ao lado do tronco',
      },
      {
        nome: 'Tríceps francês com halter',
        grupoMuscular: 'Tríceps',
        nivel: ExerciseLevel.INTERMEDIARIO,
        descricao:
          'Extensão de cotovelo acima da cabeça com foco no alongamento da cabeça longa do tríceps.',
        passoAPasso:
          'Sentado ou em pé, segure o halter acima da cabeça com o braço estabilizado, flexione o cotovelo levando o peso atrás da nuca e estenda novamente mantendo o braço próximo à cabeça.',
        errosComuns:
          'Abrir demais o cotovelo para fora ou hiperextender a lombar durante a execução.',
        series: 3,
        repeticoes: '10 a 12',
        descansoSeg: 60,
        observacoes: 'Manter o braço estabilizado próximo à cabeça',
      },
    ],
  },
  {
    dia: 2,
    tituloDia: 'Costas e Bíceps',
    descricao:
      'Divisão ABCDE (Dia 2): puxadas verticais e horizontais para dorsais acompanhadas de bíceps.',
    exercicios: [
      {
        nome: 'Puxada frontal aberta na polia',
        grupoMuscular: 'Costas',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Puxada vertical guiada na polia alta para largura dos dorsais e fortalecimento da musculatura das costas.',
        passoAPasso:
          'Sente-se com as coxas bem apoiadas, segure a barra em pegada pronada aberta, puxe em direção à parte superior do peito levando os cotovelos para baixo e para trás e retorne estendendo os braços.',
        errosComuns:
          'Balançar o tronco excessivamente para trás ou puxar a barra apenas com os braços.',
        series: 4,
        repeticoes: '8 a 12',
        descansoSeg: 90,
        observacoes: 'Puxar a barra em direção à parte superior do peito',
      },
      {
        nome: 'Remada curvada com barra',
        grupoMuscular: 'Costas',
        nivel: ExerciseLevel.INTERMEDIARIO,
        descricao:
          'Exercício composto livre para espessura dorsal, romboides, trapézio médio e estabilizadores do core.',
        passoAPasso:
          'Com joelhos levemente flexionados e tronco inclinado mantendo a coluna neutra, puxe a barra em direção ao abdômen contraindo as escápulas e retorne de forma controlada.',
        errosComuns:
          'Arredondar a coluna lombar ou erguer demais o tronco a cada repetição.',
        series: 4,
        repeticoes: '8 a 10',
        descansoSeg: 90,
        observacoes: 'Coluna neutra e abdômen contraído',
      },
      {
        nome: 'Remada baixa sentada com triângulo',
        grupoMuscular: 'Costas',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Remada horizontal na polia baixa com pegada neutra para trabalho uniforme da região média das costas.',
        passoAPasso:
          'Apoie os pés na plataforma, mantenha o peito aberto e a coluna alinhada, puxe o triângulo até próximo ao umbigo aproximando as escápulas e estenda bem os braços na volta.',
        errosComuns:
          'Curvar os ombros para frente na extensão ou usar impulso exagerado da lombar.',
        series: 3,
        repeticoes: '10 a 12',
        descansoSeg: 75,
        observacoes: 'Estender bem os braços sem perder a postura',
      },
      {
        nome: 'Rosca direta com barra W',
        grupoMuscular: 'Bíceps',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Flexão de cotovelos com barra W que reduz o estresse nos punhos enquanto trabalha o bíceps braquial.',
        passoAPasso:
          'Em pé, segure a barra W na angulação anatômica com cotovelos próximos ao tronco, flexione os braços até a altura dos ombros sem balançar o corpo e desça controlando o peso.',
        errosComuns:
          'Projetar os cotovelos para frente ou balançar a lombar para vencer a carga.',
        series: 3,
        repeticoes: '10 a 12',
        descansoSeg: 60,
        observacoes: 'Evitar balanço do tronco',
      },
      {
        nome: 'Rosca martelo com halteres',
        grupoMuscular: 'Bíceps',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Flexão de cotovelos com pegada neutra direcionada ao bíceps, braquial e braquiorradial (antebraço).',
        passoAPasso:
          'Segure um halter em cada mão com as palmas voltadas para o corpo, mantenha os cotovelos fixos ao lado do tronco, eleve os halteres até contrair e retorne devagar.',
        errosComuns:
          'Girar os punhos durante a subida ou elevar os ombros para auxiliar o movimento.',
        series: 3,
        repeticoes: '10 a 12',
        descansoSeg: 60,
        observacoes: 'Pegada neutra trabalhando braquial e antebraço',
      },
    ],
  },
  {
    dia: 3,
    tituloDia: 'Pernas (Ênfase em Quadríceps)',
    descricao:
      'Divisão ABCDE (Dia 3): treino de membros inferiores com foco em quadríceps e panturrilhas.',
    exercicios: [
      {
        nome: 'Agachamento livre com barra',
        grupoMuscular: 'Quadríceps',
        nivel: ExerciseLevel.AVANCADO,
        descricao:
          'Movimento multiarticular fundamental para força e hipertrofia de quadríceps, glúteos e cadeia posterior.',
        passoAPasso:
          'Posicione a barra sobre o trapézio, pés afastados na largura dos ombros, inspire travando o abdômen, agache empurrando o quadril para trás e joelhos alinhados até quebrar a paralela e suba empurrando o chão.',
        errosComuns:
          'Deixar os joelhos caírem para dentro (valgo dinâmico), arredondar a lombar ou tirar os calcanhares do chão.',
        series: 4,
        repeticoes: '6 a 10',
        descansoSeg: 120,
        observacoes: 'Descer até quebrar a paralela com coluna alinhada',
      },
      {
        nome: 'Leg press 45°',
        grupoMuscular: 'Quadríceps',
        nivel: ExerciseLevel.INTERMEDIARIO,
        descricao:
          'Empurrada guiada para membros inferiores que permite alta sobrecarga com estabilidade lombar.',
        passoAPasso:
          'Apoie totalmente as costas e o quadril no encosto, posicione os pés na largura dos ombros, destrave a plataforma, flexione os joelhos controladamente e empurre sem hiperestender no topo.',
        errosComuns:
          'Travar completamente os joelhos no topo ou desencostar a região lombar do banco ao descer.',
        series: 4,
        repeticoes: '10 a 12',
        descansoSeg: 90,
        observacoes: 'Não travar os joelhos no topo do movimento',
      },
      {
        nome: 'Cadeira extensora',
        grupoMuscular: 'Quadríceps',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Exercício isolado em máquina para trabalho direto das quatro cabeças do quadríceps.',
        passoAPasso:
          'Ajuste o encosto e o rolo acima dos tornozelos, estenda os joelhos por completo segurando 1 segundo no pico de contração e retorne controlando a descida.',
        errosComuns:
          'Usar impulso do tronco na saída ou soltar o peso bruscamente na descida.',
        series: 3,
        repeticoes: '12 a 15',
        descansoSeg: 60,
        observacoes: 'Pausa de 1 segundo no pico de contração',
      },
      {
        nome: 'Afundo caminhando com halteres',
        grupoMuscular: 'Quadríceps',
        nivel: ExerciseLevel.INTERMEDIARIO,
        descricao:
          'Exercício unilateral dinâmico para quadríceps, glúteos, equilíbrio e estabilidade de quadril.',
        passoAPasso:
          'Segurando um halter em cada mão, dê uma passada firme à frente mantendo o tronco ereto, desça até ambos os joelhos formarem cerca de 90° e impulsione pela perna da frente para o próximo passo.',
        errosComuns:
          'Inclinar o tronco excessivamente à frente ou cruzar os pés na mesma linha perdendo equilíbrio.',
        series: 3,
        repeticoes: '10 cada perna',
        descansoSeg: 75,
        observacoes: 'Passada firme mantendo o tronco ereto',
      },
      {
        nome: 'Panturrilha em pé na máquina',
        grupoMuscular: 'Panturrilha',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Flexão plantar com joelhos estendidos para estímulo principal do músculo gastrocnêmio.',
        passoAPasso:
          'Apoie a ponta dos pés no degrau com os ombros sob as almofadas, desça os calcanhares alongando ao máximo e eleve até a contração total no topo.',
        errosComuns:
          'Fazer movimentos curtos e rápidos sem controlar alongamento e contração.',
        series: 4,
        repeticoes: '12 a 15',
        descansoSeg: 45,
        observacoes: 'Amplitude máxima embaixo e em cima',
      },
    ],
  },
  {
    dia: 4,
    tituloDia: 'Ombros e Abdômen',
    descricao:
      'Divisão ABCDE (Dia 4): desenvolvimento completo das porções do deltoide, trapézio e core.',
    exercicios: [
      {
        nome: 'Desenvolvimento com halteres sentado',
        grupoMuscular: 'Ombros',
        nivel: ExerciseLevel.INTERMEDIARIO,
        descricao:
          'Empurrada vertical com halteres focada em deltoide anterior e lateral, além de estabilizadores escapulares.',
        passoAPasso:
          'Sentado com costas apoiadas, posicione os halteres ao lado da cabeça com cotovelos alinhados, empurre verticalmente sem bater os pesos no topo e desça até a altura das orelhas.',
        errosComuns:
          'Arquear a lombar afastando as costas do banco ou chocar os halteres no topo.',
        series: 4,
        repeticoes: '8 a 12',
        descansoSeg: 90,
        observacoes: 'Não bater os halteres no topo',
      },
      {
        nome: 'Elevação lateral com halteres',
        grupoMuscular: 'Ombros',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Abdução de ombros isolada voltada para o deltoide lateral e largura da linha dos ombros.',
        passoAPasso:
          'Em pé, segure os halteres ao lado do corpo com cotovelos semiflexionados, eleve os braços lateralmente até a linha dos ombros e desça controladamente.',
        errosComuns:
          'Usar balanço de quadril para subir cargas altas ou elevar acima da linha dos ombros encolhendo o trapézio.',
        series: 4,
        repeticoes: '12 a 15',
        descansoSeg: 60,
        observacoes: 'Elevar até a linha dos ombros com cotovelos semiflexionados',
      },
      {
        nome: 'Crucifixo inverso na máquina',
        grupoMuscular: 'Ombros',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Abdução horizontal posterior em máquina para fortalecimento e hipertrofia do deltoide posterior.',
        passoAPasso:
          'Sente-se de frente para o apoio do peito, segure as alças na altura dos ombros, abra os braços para trás mantendo leve flexão nos cotovelos e controle o retorno.',
        errosComuns:
          'Desencostar o peito do apoio ou fechar exageradamente as escápulas anulando o foco no posterior.',
        series: 3,
        repeticoes: '12 a 15',
        descansoSeg: 60,
        observacoes: 'Foco no deltoide posterior',
      },
      {
        nome: 'Encolhimento com halteres',
        grupoMuscular: 'Trapézio',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Elevação escapular com halteres voltada para as fibras superiores do trapézio.',
        passoAPasso:
          'Em pé com os braços estendidos ao lado do corpo segurando os halteres, eleve os ombros verticalmente em direção às orelhas, segure brevemente no topo e desça devagar.',
        errosComuns:
          'Girar os ombros em círculos ou flexionar os cotovelos durante a subida.',
        series: 3,
        repeticoes: '12 a 15',
        descansoSeg: 60,
        observacoes: 'Elevar os ombros verticalmente sem girar',
      },
      {
        nome: 'Abdominal infra na paralela ou solo',
        grupoMuscular: 'Abdômen',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Elevação de pernas ou joelhos com foco na ativação da porção inferior do reto abdominal.',
        passoAPasso:
          'Apoiado na paralela ou deitado no solo com mãos estabilizando o quadril, eleve as pernas flexionando levemente a pelve para cima e controle a descida sem arquear a lombar.',
        errosComuns:
          'Balançar as pernas com impulso ou deixar a lombar descolar e arquear na descida.',
        series: 3,
        repeticoes: '15 a 20',
        descansoSeg: 45,
        observacoes: 'Controlar a descida das pernas sem arquear a lombar',
      },
    ],
  },
  {
    dia: 5,
    tituloDia: 'Posterior de Coxa e Glúteos',
    descricao:
      'Divisão ABCDE (Dia 5): ênfase em cadeia posterior (isquiotibiais, glúteos e panturrilha).',
    exercicios: [
      {
        nome: 'Levantamento terra romeno (RDL)',
        grupoMuscular: 'Posterior de Coxa',
        nivel: ExerciseLevel.AVANCADO,
        descricao:
          'Exercício dominante de quadril que promove alto alongamento e tensão mecânica nos isquiotibiais e glúteos.',
        passoAPasso:
          'Em pé segurando a barra na largura dos ombros e joelhos destravados, empurre o quadril para trás mantendo a barra rente às pernas e a coluna neutra até sentir o alongamento posterior, retornando pela extensão do quadril.',
        errosComuns:
          'Arredondar a coluna lombar, afastar a barra do corpo ou dobrar demais os joelhos transformando em agachamento.',
        series: 4,
        repeticoes: '8 a 10',
        descansoSeg: 90,
        observacoes:
          'Empurrar o quadril para trás mantendo a barra rente às pernas',
      },
      {
        nome: 'Mesa flexora',
        grupoMuscular: 'Posterior de Coxa',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Flexão de joelhos em decúbito ventral para isolamento dos músculos posteriores da coxa.',
        passoAPasso:
          'Deite-se na mesa com o eixo dos joelhos alinhado ao pivô da máquina, mantenha o quadril firme no banco, flexione os joelhos levando o rolo em direção aos glúteos e retorne devagar.',
        errosComuns:
          'Levantar o quadril do banco durante a puxada ou acelerar a fase excêntrica.',
        series: 4,
        repeticoes: '10 a 12',
        descansoSeg: 75,
        observacoes: 'Manter o quadril apoiado no banco durante toda a série',
      },
      {
        nome: 'Elevação pélvica com barra (Hip Thrust)',
        grupoMuscular: 'Glúteos',
        nivel: ExerciseLevel.INTERMEDIARIO,
        descricao:
          'Extensão de quadril com carga axial apoiada na pelve, principal exercício para hipertrofia de glúteo máximo.',
        passoAPasso:
          'Apoie as escápulas no banco com os pés firmes e canelas verticais no topo, eleve o quadril contraindo os glúteos por 1 segundo no ponto mais alto e desça com controle.',
        errosComuns:
          'Hiperextender a coluna lombar no topo ou posicionar os pés muito à frente/atrás.',
        series: 4,
        repeticoes: '10 a 12',
        descansoSeg: 90,
        observacoes: 'Contração máxima de glúteos no topo por 1 segundo',
      },
      {
        nome: 'Cadeira flexora',
        grupoMuscular: 'Posterior de Coxa',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Flexão de joelhos sentado, trabalhando os isquiotibiais em posição de maior pré-alongamento no quadril.',
        passoAPasso:
          'Ajuste o encosto e a trava sobre as coxas, puxe o apoio para baixo flexionando os joelhos completamente e retorne com cadência controlada.',
        errosComuns:
          'Deixar a trava das coxas frouxa ou perder o contato das costas com o encosto.',
        series: 3,
        repeticoes: '12 a 15',
        descansoSeg: 60,
        observacoes: 'Cadência controlada na volta',
      },
      {
        nome: 'Panturrilha sentado (Gêmeos)',
        grupoMuscular: 'Panturrilha',
        nivel: ExerciseLevel.INICIANTE,
        descricao:
          'Flexão plantar com joelhos flexionados a 90° para isolamento predominante do músculo sóleo.',
        passoAPasso:
          'Sente-se ajustando o apoio acima dos joelhos, desça os calcanhares pausando 1 segundo no alongamento inferior e eleve contraindo completamente.',
        errosComuns:
          'Quicar no ponto mais baixo sem pausa e reduzir a amplitude do movimento.',
        series: 4,
        repeticoes: '12 a 15',
        descansoSeg: 45,
        observacoes: 'Pausa de 1 segundo no alongamento inferior',
      },
    ],
  },
];

const USUARIO_ID_ALVO = 2;

async function obterOuCriarUsuarioAlvo(prisma: PrismaClient) {
  const usuarioAlvo = await prisma.user.findUnique({
    where: { id: USUARIO_ID_ALVO },
  });
  if (usuarioAlvo) return usuarioAlvo;

  const alunoPreferencial = await prisma.user.findUnique({
    where: { email: 'carlos.aluno@risefit.com' },
  });
  if (alunoPreferencial) return alunoPreferencial;

  const qualquerAluno = await prisma.user.findFirst({
    where: { cargo: Cargo.ALUNO },
    orderBy: { id: 'asc' },
  });
  if (qualquerAluno) return qualquerAluno;

  const qualquerUsuario = await prisma.user.findFirst({
    orderBy: { id: 'asc' },
  });
  if (qualquerUsuario) return qualquerUsuario;

  const senhaHash = await bcrypt.hash('SenhaForte@123', SALT_ROUNDS);
  return prisma.user.upsert({
    where: { email: 'carlos.aluno@risefit.com' },
    update: {},
    create: {
      nome: 'Carlos Aluno',
      email: 'carlos.aluno@risefit.com',
      senha: senhaHash,
      dataNascimento: new Date('1998-06-22'),
      telefone: '11988887777',
      cargo: Cargo.ALUNO,
    },
  });
}

export async function seedTreinosABCDE(prisma: PrismaClient) {
  console.log('\n💪 Povoando Exercícios e Plano de Treino (ABCDE)...');

  const usuarioAlvo = await obterOuCriarUsuarioAlvo(prisma);
  console.log(
    `👤 Usuário vinculado aos treinos: ID ${usuarioAlvo.id} | ${usuarioAlvo.nome} (${usuarioAlvo.email})`,
  );

  const exerciciosDoPlano: {
    exercicioId: number;
    dia: number;
    tituloDia: string;
    ordem: number;
    item: ExercicioTreinoSeed;
  }[] = [];

  for (const diaSeed of DIAS_TREINO_ABCDE) {
    for (const [index, item] of diaSeed.exercicios.entries()) {
      const existente = await prisma.exercise.findFirst({
        where: { nome: item.nome },
      });

      const exercicio = existente
        ? await prisma.exercise.update({
            where: { id: existente.id },
            data: {
              grupoMuscular: item.grupoMuscular,
              nivel: item.nivel,
              descricao: item.descricao,
              passoAPasso: item.passoAPasso,
              errosComuns: item.errosComuns,
              ativo: true,
            },
          })
        : await prisma.exercise.create({
            data: {
              nome: item.nome,
              grupoMuscular: item.grupoMuscular,
              nivel: item.nivel,
              descricao: item.descricao,
              passoAPasso: item.passoAPasso,
              errosComuns: item.errosComuns,
              ativo: true,
            },
          });

      exerciciosDoPlano.push({
        exercicioId: exercicio.id,
        dia: diaSeed.dia,
        tituloDia: diaSeed.tituloDia,
        ordem: index + 1,
        item,
      });
    }
  }

  const nomesDosPlanosAntigos = DIAS_TREINO_ABCDE.map(
    (diaSeed, index) =>
      `Treino ${String.fromCharCode(65 + index)} — ${diaSeed.tituloDia}`,
  );

  const planoExistente = await prisma.workoutPlan.findFirst({
    where: {
      usuarioId: usuarioAlvo.id,
      nome: NOME_PLANO_ABCDE,
    },
    orderBy: { id: 'asc' },
  });

  const planoTreino = await prisma.$transaction(async (tx) => {
    await tx.workoutPlan.deleteMany({
      where: {
        usuarioId: usuarioAlvo.id,
        nome: { in: nomesDosPlanosAntigos },
      },
    });

    const plano = planoExistente
      ? await tx.workoutPlan.update({
          where: { id: planoExistente.id },
          data: {
            nome: NOME_PLANO_ABCDE,
            descricao: DESCRICAO_PLANO_ABCDE,
            ativo: true,
          },
        })
      : await tx.workoutPlan.create({
          data: {
            usuarioId: usuarioAlvo.id,
            nome: NOME_PLANO_ABCDE,
            descricao: DESCRICAO_PLANO_ABCDE,
            ativo: true,
          },
        });

    await tx.workoutPlanExercise.deleteMany({
      where: { planoTreinoId: plano.id },
    });

    await tx.workoutPlanExercise.createMany({
      data: exerciciosDoPlano.map(
        ({ exercicioId, dia, tituloDia, ordem, item }) => ({
          planoTreinoId: plano.id,
          exercicioId,
          dia,
          tituloDia,
          ordem,
          series: item.series,
          repeticoes: item.repeticoes,
          descansoSeg: item.descansoSeg,
          observacoes: item.observacoes,
        }),
      ),
    });

    return plano;
  });

  console.log(
    `✅ Plano de treino configurado: ID ${planoTreino.id} | ${planoTreino.nome}`,
  );

  for (const diaSeed of DIAS_TREINO_ABCDE) {
    console.log(
      `   • Dia ${diaSeed.dia} (${diaSeed.tituloDia}): ${diaSeed.exercicios.length} exercícios`,
    );
  }

  console.log(
    `🏋️ Total de exercícios configurados no protocolo ABCDE: ${exerciciosDoPlano.length}`,
  );
}

const executadoDiretamente =
  process.argv[1]?.replace(/\\/g, '/').endsWith('seed-treinos.ts') ?? false;

if (executadoDiretamente) {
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

  seedTreinosABCDE(prisma)
    .then(() => {
      console.log('\n✨ Seed de treinos ABCDE finalizado com sucesso!');
    })
    .catch((error) => {
      console.error('❌ Erro durante o seed de treinos ABCDE:', error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
