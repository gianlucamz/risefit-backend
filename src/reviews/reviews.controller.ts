import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
} from '@nestjs/common';
import { createReviewSchema } from './dto/create-review.dto.js';
import { ReviewsService } from './reviews.service.js';

@Controller('reviews')
export class ReviewsController {
    constructor(private readonly reviewsService: ReviewsService) { }

    @Get()
    listar(
        @Query('profissionalId') profissionalIdRaw?: string,
        @Query('produtoId') produtoIdRaw?: string,
    ) {
        const profissionalId = profissionalIdRaw ? Number(profissionalIdRaw) : undefined;
        const produtoId = produtoIdRaw ? Number(produtoIdRaw) : undefined;

        if (
            (!profissionalId && !produtoId) ||
            (profissionalId !== undefined && (!Number.isInteger(profissionalId) || profissionalId <= 0)) ||
            (produtoId !== undefined && (!Number.isInteger(produtoId) || produtoId <= 0))
        ) {
            throw new BadRequestException(
                'Informe profissionalId ou produtoId válido na query.',
            );
        }

        return this.reviewsService.listarPorAlvo({ profissionalId, produtoId });
    }

    @Post()
    criar(@Body() body: unknown) {
        const parsed = createReviewSchema.safeParse(body);
        if (!parsed.success) {
            throw new BadRequestException(parsed.error.flatten().fieldErrors);
        }
        return this.reviewsService.criarOuAtualizar(parsed.data);
    }

    @Delete(':id')
    remover(
        @Param('id', ParseIntPipe) id: number,
        @Query('usuarioId') usuarioIdRaw?: string,
    ) {
        const usuarioId = usuarioIdRaw ? Number(usuarioIdRaw) : undefined;
        return this.reviewsService.remover(
            id,
            usuarioId && Number.isInteger(usuarioId) && usuarioId > 0 ? usuarioId : undefined,
        );
    }
}