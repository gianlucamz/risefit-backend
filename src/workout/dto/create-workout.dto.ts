import { z } from 'zod';

export const workoutExerciseItemSchema = z.object({
    exercicioId: z.number().int().positive(),
    dia: z.number().int().min(1).max(14).default(1),
    tituloDia: z.string().trim().max(100).optional().nullable(),
    ordem: z.number().int().positive().optional(),
    series: z.number().int().positive().default(3),
    repeticoes: z.string().trim().min(1).max(50),
    carga: z.string().trim().max(50).optional().nullable(),
    descansoSeg: z.number().int().nonnegative().optional().nullable(),
    observacoes: z.string().trim().optional().nullable(),
});

export const createWorkoutSchema = z.object({
    usuarioId: z.number().int().positive(),
    nome: z.string().trim().min(1).max(150),
    descricao: z.string().trim().optional().nullable(),
    ativo: z.boolean().optional().default(true),
    exercicios: z.array(workoutExerciseItemSchema).min(1),
});

export type CreateWorkoutPlanDto = z.infer<typeof createWorkoutSchema>;