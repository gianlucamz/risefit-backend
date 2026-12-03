import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateWorkoutPlanDto } from './dto/create-workout.dto.js';

export interface ExercicioDoPlano {
    dia: number;
    tituloDia: string | null;
    ordem: number;
}

export interface PlanoComExercicios<TExercicio extends ExercicioDoPlano> {
    exercicios: TExercicio[];
}

function gerarLetraDia(dia: number) {
    return String.fromCharCode(64 + dia);
}

function montarDivisoes<TExercicio extends ExercicioDoPlano>(
    exercicios: TExercicio[],
) {
    const dias = new Map<
        number,
        { titulo: string | null; exercicios: TExercicio[] }
    >();

    const exerciciosOrdenados = [...exercicios].sort(
        (a, b) => a.dia - b.dia || a.ordem - b.ordem,
    );

    for (const exercicio of exerciciosOrdenados) {
        const dia = exercicio.dia ?? 1;
        const grupo = dias.get(dia) ?? { titulo: null, exercicios: [] };

        if (!grupo.titulo && exercicio.tituloDia) {
            grupo.titulo = exercicio.tituloDia;
        }

        grupo.exercicios.push(exercicio);
        dias.set(dia, grupo);
    }

    return [...dias.entries()]
        .sort(([diaA], [diaB]) => diaA - diaB)
        .map(([dia, grupo]) => {
            const letra = gerarLetraDia(dia);
            const codigo = `Treino ${letra}`;

            return {
                dia,
                letra,
                codigo,
                titulo: grupo.titulo ?? codigo,
                exercicios: [...grupo.exercicios].sort(
                    (a, b) => a.ordem - b.ordem,
                ),
            };
        });
}

function comDivisoes<
    TExercicio extends ExercicioDoPlano,
    TPlano extends PlanoComExercicios<TExercicio>,
>(plano: TPlano) {
    return {
        ...plano,
        divisoes: montarDivisoes(plano.exercicios),
    };
}

@Injectable()
export class WorkoutService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateWorkoutPlanDto) {
        const user = await this.prisma.user.findUnique({
            where: { id: dto.usuarioId },
            select: { id: true },
        });

        if (!user) {
            throw new NotFoundException('Usuário não encontrado para o plano de treino');
        }

        const exerciseIds = dto.exercicios.map((item) => item.exercicioId);
        const foundExercises = await this.prisma.exercise.findMany({
            where: { id: { in: exerciseIds } },
            select: { id: true },
        });

        if (foundExercises.length !== new Set(exerciseIds).size) {
            throw new BadRequestException(
                'Um ou mais exercícios informados não existem no banco',
            );
        }

        const proximaOrdemPorDia = new Map<number, number>();
        const exerciciosData = dto.exercicios.map((item) => {
            const dia = item.dia ?? 1;
            const proximaOrdem = (proximaOrdemPorDia.get(dia) ?? 0) + 1;
            const ordem = item.ordem ?? proximaOrdem;

            proximaOrdemPorDia.set(dia, Math.max(proximaOrdem, ordem));

            return {
                exercicioId: item.exercicioId,
                dia,
                tituloDia: item.tituloDia ?? null,
                ordem,
                series: item.series,
                repeticoes: item.repeticoes,
                carga: item.carga ?? null,
                descansoSeg: item.descansoSeg ?? null,
                observacoes: item.observacoes ?? null,
            };
        });

        const plano = await this.prisma.workoutPlan.create({
            data: {
                usuarioId: dto.usuarioId,
                nome: dto.nome,
                descricao: dto.descricao ?? null,
                ativo: dto.ativo ?? true,
                exercicios: {
                    create: exerciciosData,
                },
            },
            include: {
                usuario: {
                    select: {
                        id: true,
                        nome: true,
                        email: true,
                    },
                },
                exercicios: {
                    orderBy: [{ dia: 'asc' }, { ordem: 'asc' }],
                    include: {
                        exercicio: true,
                    },
                },
            },
        });

        return comDivisoes(plano);
    }

    async findAll(usuarioId?: number) {
        const planos = await this.prisma.workoutPlan.findMany({
            where: {
                ...(usuarioId ? { usuarioId } : {}),
            },
            orderBy: { id: 'desc' },
            include: {
                usuario: {
                    select: {
                        id: true,
                        nome: true,
                        email: true,
                    },
                },
                exercicios: {
                    orderBy: [{ dia: 'asc' }, { ordem: 'asc' }],
                    include: {
                        exercicio: true,
                    },
                },
            },
        });

        return planos.map((plano) => comDivisoes(plano));
    }

    async findOne(id: number) {
        const plan = await this.prisma.workoutPlan.findUnique({
            where: { id },
            include: {
                usuario: {
                    select: {
                        id: true,
                        nome: true,
                        email: true,
                    },
                },
                exercicios: {
                    orderBy: [{ dia: 'asc' }, { ordem: 'asc' }],
                    include: {
                        exercicio: true,
                    },
                },
            },
        });

        if (!plan) {
            throw new NotFoundException('Plano de treino não encontrado');
        }

        return comDivisoes(plan);
    }

    async remove(id: number) {
        await this.findOne(id);

        return this.prisma.workoutPlan.delete({
            where: { id },
        });
    }
}
