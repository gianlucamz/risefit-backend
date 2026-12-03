import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { WorkoutRecordType } from '../generated/prisma/client.js';

const JANELA_SEMANAS = 5;

export interface CriarRegistroProgressoInput {
    planoId?: number;
    dia?: number;
    codigoTreino?: string;
    tipo?: 'treino' | 'cardio';
    duracaoSeg?: number;
    caloriasKcal?: number;
}

@Injectable()
export class ProgressService {
    constructor(private readonly prisma: PrismaService) { }

    private obterDomingoBase(dataBase: Date = new Date()): Date {
        const domingo = new Date(
            dataBase.getFullYear(),
            dataBase.getMonth(),
            dataBase.getDate(),
        );
        domingo.setDate(domingo.getDate() - domingo.getDay());
        return domingo;
    }

    private formatarChaveDomingo(dataBase: Date = new Date()): string {
        const domingo = this.obterDomingoBase(dataBase);
        const ano = domingo.getFullYear();
        const mes = String(domingo.getMonth() + 1).padStart(2, '0');
        const dia = String(domingo.getDate()).padStart(2, '0');
        return `${ano}-${mes}-${dia}`;
    }

    private obterLimiteCincoSemanas(dataBase: Date = new Date()): {
        chaveLimite: string;
        dataLimite: Date;
    } {
        const domingoAtual = this.obterDomingoBase(dataBase);
        const domingoMaisAntigoMantido = new Date(domingoAtual);
        domingoMaisAntigoMantido.setDate(
            domingoMaisAntigoMantido.getDate() - (JANELA_SEMANAS - 1) * 7,
        );

        return {
            chaveLimite: this.formatarChaveDomingo(domingoMaisAntigoMantido),
            dataLimite: domingoMaisAntigoMantido,
        };
    }

    async podarHistoricoAntigo(
        usuarioId: number,
        dataBase: Date = new Date(),
    ): Promise<void> {
        const { chaveLimite, dataLimite } = this.obterLimiteCincoSemanas(dataBase);

        await this.prisma.progressRecord.deleteMany({
            where: {
                usuarioId,
                OR: [
                    { chaveSemana: { lt: chaveLimite } },
                    { concluidoEm: { lt: dataLimite } },
                ],
            },
        });
    }

    private async garantirUsuarioExiste(usuarioId: number) {
        const usuario = await this.prisma.user.findUnique({
            where: { id: usuarioId },
            select: {
                id: true,
                pesoKg: true,
                pesoAtualizadoEm: true,
            },
        });

        if (!usuario) {
            throw new NotFoundException('Usuário não encontrado');
        }

        return usuario;
    }

    async obterProgresso(usuarioId: number) {
        await this.garantirUsuarioExiste(usuarioId);
        const agora = new Date();
        await this.podarHistoricoAntigo(usuarioId, agora);

        const [usuario, registros] = await Promise.all([
            this.prisma.user.findUnique({
                where: { id: usuarioId },
                select: {
                    pesoKg: true,
                    pesoAtualizadoEm: true,
                },
            }),
            this.prisma.progressRecord.findMany({
                where: { usuarioId },
                orderBy: { concluidoEm: 'desc' },
            }),
        ]);

        const pesoNumero =
            usuario?.pesoKg !== null && usuario?.pesoKg !== undefined
                ? Number(usuario.pesoKg)
                : null;

        return {
            pesoKg:
                pesoNumero !== null && Number.isFinite(pesoNumero) ? pesoNumero : null,
            pesoAtualizadoEm: usuario?.pesoAtualizadoEm?.toISOString() ?? null,
            registros: registros.map((r) => ({
                id: String(r.id),
                concluidoEm: r.concluidoEm.toISOString(),
                duracaoSeg: r.duracaoSeg,
                caloriasKcal: r.caloriasKcal,
                tipo: r.tipo === WorkoutRecordType.CARDIO ? 'cardio' : 'treino',
                dia: r.dia ?? undefined,
                codigoTreino: r.codigoTreino ?? undefined,
                planoId: r.planoId ?? undefined,
                chaveSemana: r.chaveSemana,
            })),
        };
    }

    async registrarConclusao(
        usuarioId: number,
        input: CriarRegistroProgressoInput,
    ) {
        await this.garantirUsuarioExiste(usuarioId);
        const agora = new Date();
        await this.podarHistoricoAntigo(usuarioId, agora);

        const tipoPrisma =
            input.tipo === 'cardio'
                ? WorkoutRecordType.CARDIO
                : WorkoutRecordType.TREINO;

        const criado = await this.prisma.progressRecord.create({
            data: {
                usuarioId,
                planoId: input.planoId ?? null,
                dia: input.dia ?? null,
                codigoTreino: input.codigoTreino?.trim() || null,
                tipo: tipoPrisma,
                duracaoSeg: Math.max(0, Math.round(input.duracaoSeg ?? 0)),
                caloriasKcal: Math.max(0, Math.round(input.caloriasKcal ?? 0)),
                chaveSemana: this.formatarChaveDomingo(agora),
                concluidoEm: agora,
            },
        });

        return {
            id: String(criado.id),
            concluidoEm: criado.concluidoEm.toISOString(),
            duracaoSeg: criado.duracaoSeg,
            caloriasKcal: criado.caloriasKcal,
            tipo: criado.tipo === WorkoutRecordType.CARDIO ? 'cardio' : 'treino',
            dia: criado.dia ?? undefined,
            codigoTreino: criado.codigoTreino ?? undefined,
            planoId: criado.planoId ?? undefined,
            chaveSemana: criado.chaveSemana,
        };
    }

    async atualizarPeso(usuarioId: number, pesoKg: number) {
        await this.garantirUsuarioExiste(usuarioId);
        const pesoFormatado = Number(pesoKg.toFixed(1));
        const agora = new Date();

        const atualizado = await this.prisma.user.update({
            where: { id: usuarioId },
            data: {
                pesoKg: pesoFormatado,
                pesoAtualizadoEm: agora,
            },
            select: {
                pesoKg: true,
                pesoAtualizadoEm: true,
            },
        });

        return {
            pesoKg: atualizado.pesoKg !== null ? Number(atualizado.pesoKg) : null,
            pesoAtualizadoEm: atualizado.pesoAtualizadoEm?.toISOString() ?? null,
        };
    }
}