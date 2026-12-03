import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
} from '@nestjs/common';
import {
    ProgressService,
    type CriarRegistroProgressoInput,
} from './progress.service.js';

@Controller('users/:usuarioId/progress')
export class ProgressController {
    constructor(private readonly progressService: ProgressService) { }

    @Get()
    obterProgresso(@Param('usuarioId', ParseIntPipe) usuarioId: number) {
        return this.progressService.obterProgresso(usuarioId);
    }

    @Post('completions')
    registrarConclusao(
        @Param('usuarioId', ParseIntPipe) usuarioId: number,
        @Body() body: Record<string, unknown>,
    ) {
        const tipo =
            body.tipo === 'cardio' || body.tipo === 'treino' ? body.tipo : undefined;

        const planoId =
            typeof body.planoId === 'number' && Number.isInteger(body.planoId)
                ? body.planoId
                : undefined;

        const dia =
            typeof body.dia === 'number' && Number.isInteger(body.dia) && body.dia > 0
                ? body.dia
                : undefined;

        const codigoTreino =
            typeof body.codigoTreino === 'string' ? body.codigoTreino : undefined;

        const duracaoSeg =
            typeof body.duracaoSeg === 'number' && Number.isFinite(body.duracaoSeg)
                ? Math.max(0, Math.round(body.duracaoSeg))
                : 0;

        const caloriasKcal =
            typeof body.caloriasKcal === 'number' &&
                Number.isFinite(body.caloriasKcal)
                ? Math.max(0, Math.round(body.caloriasKcal))
                : 0;

        const payload: CriarRegistroProgressoInput = {
            planoId,
            dia,
            codigoTreino,
            tipo,
            duracaoSeg,
            caloriasKcal,
        };

        return this.progressService.registrarConclusao(usuarioId, payload);
    }

    @Put('weight')
    atualizarPeso(
        @Param('usuarioId', ParseIntPipe) usuarioId: number,
        @Body() body: Record<string, unknown>,
    ) {
        const rawPeso = body.pesoKg ?? body.peso;
        const pesoNumero =
            typeof rawPeso === 'number'
                ? rawPeso
                : typeof rawPeso === 'string'
                    ? Number(rawPeso.replace(',', '.').trim())
                    : Number.NaN;

        if (!Number.isFinite(pesoNumero) || pesoNumero <= 0 || pesoNumero > 500) {
            throw new BadRequestException(
                'Informe um peso válido entre 0,1 kg e 500 kg',
            );
        }

        return this.progressService.atualizarPeso(usuarioId, pesoNumero);
    }
}