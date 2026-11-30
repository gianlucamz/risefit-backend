import { z } from 'zod';

export const createReviewSchema = z
    .object({
        usuarioId: z.coerce.number().int().positive('Usuário inválido.'),
        profissionalId: z.coerce.number().int().positive().optional(),
        produtoId: z.coerce.number().int().positive().optional(),
        nota: z.coerce
            .number()
            .int('A nota deve ser um número inteiro.')
            .min(1, 'A nota mínima é 1.')
            .max(5, 'A nota máxima é 5.'),
        comentario: z.string().trim().max(2000).optional(),
    })
    .refine(
        (data) =>
            (Boolean(data.profissionalId) && !data.produtoId) ||
            (!data.profissionalId && Boolean(data.produtoId)),
        {
            message: 'Informe profissionalId ou produtoId (exatamente um alvo).',
            path: ['profissionalId'],
        },
    );

export const updateCommentSchema = z.object({
    usuarioId: z.coerce.number().int().positive(),
    conteudo: z.string().trim().min(1, 'Informe o texto do comentário.').max(2000),
    nota: z.coerce.number().int().min(1).max(5).optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;