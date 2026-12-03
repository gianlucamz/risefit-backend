import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateWorkoutPlanDto } from './dto/create-workout.dto.js';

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

        return this.prisma.workoutPlan.create({
            data: {
                usuarioId: dto.usuarioId,
                nome: dto.nome,
                descricao: dto.descricao ?? null,
                ativo: dto.ativo ?? true,
                exercicios: {
                    create: dto.exercicios.map((item, idx) => ({
                        exercicioId: item.exercicioId,
                        ordem: item.ordem ?? idx + 1,
                        series: item.series,
                        repeticoes: item.repeticoes,
                        carga: item.carga ?? null,
                        descansoSeg: item.descansoSeg ?? null,
                        observacoes: item.observacoes ?? null,
                    })),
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
                    orderBy: { ordem: 'asc' },
                    include: {
                        exercicio: true,
                    },
                },
            },
        });
    }

    findAll(usuarioId?: number) {
        return this.prisma.workoutPlan.findMany({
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
                    orderBy: { ordem: 'asc' },
                    include: {
                        exercicio: true,
                    },
                },
            },
        });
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
                    orderBy: { ordem: 'asc' },
                    include: {
                        exercicio: true,
                    },
                },
            },
        });

        if (!plan) {
            throw new NotFoundException('Plano de treino não encontrado');
        }

        return plan;
    }

    async remove(id: number) {
        await this.findOne(id);

        return this.prisma.workoutPlan.delete({
            where: { id },
        });
    }
}