import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateReviewInput } from './dto/create-review.dto.js';

@Injectable()
export class ReviewsService {
    constructor(private readonly prisma: PrismaService) { }

    private async validarAlvoEComUsuario(
        usuarioId: number,
        profissionalId?: number,
        produtoId?: number,
    ) {
        const usuario = await this.prisma.user.findUnique({
            where: { id: usuarioId },
            select: { id: true },
        });
        if (!usuario) {
            throw new NotFoundException('Usuário não encontrado.');
        }

        if (profissionalId) {
            const profissional = await this.prisma.professional.findUnique({
                where: { id: profissionalId },
                select: { id: true },
            });
            if (!profissional) {
                throw new NotFoundException('Profissional não encontrado.');
            }
        }

        if (produtoId) {
            const produto = await this.prisma.product.findUnique({
                where: { id: produtoId },
                select: { id: true },
            });
            if (!produto) {
                throw new NotFoundException('Produto não encontrado.');
            }
        }
    }

    async criarOuAtualizar(input: CreateReviewInput) {
        const profissionalId = input.profissionalId ?? null;
        const produtoId = input.produtoId ?? null;

        if (!profissionalId && !produtoId) {
            throw new BadRequestException('Informe um profissional ou produto.');
        }

        await this.validarAlvoEComUsuario(
            input.usuarioId,
            profissionalId ?? undefined,
            produtoId ?? undefined,
        );

        const review = await this.prisma.$transaction(async (tx) => {
            const existente = profissionalId
                ? await tx.review.findFirst({
                    where: { usuarioId: input.usuarioId, profissionalId },
                })
                : await tx.review.findFirst({
                    where: { usuarioId: input.usuarioId, produtoId: produtoId! },
                });

            const salvo = existente
                ? await tx.review.update({
                    where: { id: existente.id },
                    data: { nota: input.nota },
                })
                : await tx.review.create({
                    data: {
                        usuarioId: input.usuarioId,
                        profissionalId,
                        produtoId,
                        nota: input.nota,
                    },
                });

            const textoComentario = input.comentario?.trim() ?? '';

            if (textoComentario.length > 0) {
                const comentarioExistente = await tx.comment.findFirst({
                    where: { avaliacaoId: salvo.id },
                    orderBy: { id: 'desc' },
                });

                if (comentarioExistente) {
                    await tx.comment.update({
                        where: { id: comentarioExistente.id },
                        data: { conteudo: textoComentario },
                    });
                } else {
                    await tx.comment.create({
                        data: {
                            avaliacaoId: salvo.id,
                            usuarioId: input.usuarioId,
                            conteudo: textoComentario,
                        },
                    });
                }
            }

            return tx.review.findUniqueOrThrow({
                where: { id: salvo.id },
                include: {
                    usuario: { select: { id: true, nome: true } },
                    comentarios: {
                        orderBy: { criadoEm: 'desc' },
                        select: {
                            id: true,
                            avaliacaoId: true,
                            usuarioId: true,
                            conteudo: true,
                            criadoEm: true,
                            atualizadoEm: true,
                        },
                    },
                },
            });
        });

        const resumo = await this.listarPorAlvo({
            profissionalId: profissionalId ?? undefined,
            produtoId: produtoId ?? undefined,
        });

        return {
            avaliacao: review,
            mediaNotas: resumo.mediaNotas,
            totalAvaliacoes: resumo.totalAvaliacoes,
        };
    }

    async listarPorAlvo(filtro: { profissionalId?: number; produtoId?: number }) {
        const where = filtro.profissionalId
            ? { profissionalId: filtro.profissionalId }
            : filtro.produtoId
                ? { produtoId: filtro.produtoId }
                : undefined;

        if (!where) {
            throw new BadRequestException('Filtro de alvo inválido.');
        }

        const [avaliacoes, agregado] = await Promise.all([
            this.prisma.review.findMany({
                where,
                orderBy: { atualizadoEm: 'desc' },
                include: {
                    usuario: { select: { id: true, nome: true } },
                    comentarios: {
                        orderBy: { criadoEm: 'desc' },
                        select: {
                            id: true,
                            avaliacaoId: true,
                            usuarioId: true,
                            conteudo: true,
                            criadoEm: true,
                            atualizadoEm: true,
                        },
                    },
                },
            }),
            this.prisma.review.aggregate({
                where,
                _avg: { nota: true },
                _count: { _all: true },
            }),
        ]);

        const totalAvaliacoes = agregado._count._all;
        const mediaNotas =
            totalAvaliacoes > 0 && agregado._avg.nota !== null
                ? Number(Number(agregado._avg.nota).toFixed(1))
                : 0;

        return {
            mediaNotas,
            totalAvaliacoes,
            avaliacoes,
        };
    }

    async remover(reviewId: number, usuarioId?: number) {
        const review = await this.prisma.review.findUnique({
            where: { id: reviewId },
        });

        if (!review) {
            throw new NotFoundException('Avaliação não encontrada.');
        }

        if (usuarioId && review.usuarioId !== usuarioId) {
            throw new ForbiddenException(
                'Você só pode remover a sua própria avaliação.',
            );
        }

        await this.prisma.review.delete({ where: { id: reviewId } });
        return { removido: true, id: reviewId };
    }

    async editarComentario(
        commentId: number,
        usuarioId: number,
        conteudo: string,
        nota?: number,
    ) {
        const texto = conteudo.trim();
        if (!texto) {
            throw new BadRequestException('O comentário não pode ficar vazio.');
        }

        const comentario = await this.prisma.comment.findUnique({
            where: { id: commentId },
            include: { avaliacao: true },
        });

        if (!comentario) {
            throw new NotFoundException('Comentário não encontrado.');
        }

        if (comentario.usuarioId !== usuarioId) {
            throw new ForbiddenException(
                'Você só pode editar o seu próprio comentário.',
            );
        }

        await this.prisma.$transaction(async (tx) => {
            await tx.comment.update({
                where: { id: commentId },
                data: { conteudo: texto },
            });

            if (
                nota !== undefined &&
                Number.isInteger(nota) &&
                nota >= 1 &&
                nota <= 5
            ) {
                await tx.review.update({
                    where: { id: comentario.avaliacaoId },
                    data: { nota },
                });
            }
        });

        return { atualizado: true, id: commentId };
    }

    async removerComentario(commentId: number, usuarioId: number) {
        const comentario = await this.prisma.comment.findUnique({
            where: { id: commentId },
        });

        if (!comentario) {
            throw new NotFoundException('Comentário não encontrado.');
        }

        if (comentario.usuarioId !== usuarioId) {
            throw new ForbiddenException(
                'Você só pode excluir o seu próprio comentário.',
            );
        }

        await this.prisma.comment.delete({ where: { id: commentId } });
        return { removido: true, id: commentId };
    }
}

