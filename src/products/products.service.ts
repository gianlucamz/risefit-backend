import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) { }

  private validateId(id: number): number {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new BadRequestException('ID inválido');
    }

    return id;
  }

  private normalizeOptionalText(value?: string | null): string | null | undefined {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  }

  async create(dto: CreateProductDto) {
    const descricao = this.normalizeOptionalText(dto.descricao);
    const urlImagem = this.normalizeOptionalText(dto.urlImagem);

    try {
      return await this.prisma.product.create({
        data: {
          nome: dto.nome.trim(),
          ...(descricao !== undefined && { descricao }),
          ...(dto.categoria !== undefined && { categoria: dto.categoria }),
          preco: new Prisma.Decimal(dto.preco),
          ...(dto.estoque !== undefined && { estoque: dto.estoque }),
          ...(urlImagem !== undefined && { urlImagem }),
          ...(dto.ativo !== undefined && { ativo: dto.ativo }),
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Já existe um produto com estes dados');
        }
      }

      throw error;
    }
  }

  findAll(incluirInativos = false) {
    return this.prisma.product.findMany({
      where: incluirInativos ? undefined : { ativo: true },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const productId = this.validateId(id);

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Produto não encontrado');
    }

    return product;
  }

  async update(id: number, dto: UpdateProductDto) {
    const productId = this.validateId(id);

    await this.findOne(productId);

    const { preco, nome, descricao, urlImagem, categoria, ativo, ...dados } = dto;
    const descricaoNormalizada = this.normalizeOptionalText(descricao);
    const urlImagemNormalizada = this.normalizeOptionalText(urlImagem);

    const data: Prisma.ProductUpdateInput = {
      ...dados,
      ...(nome !== undefined && { nome: nome.trim() }),
      ...(categoria !== undefined && { categoria }),
      ...(ativo !== undefined && { ativo }),
      ...(descricaoNormalizada !== undefined && {
        descricao: descricaoNormalizada,
      }),
      ...(urlImagemNormalizada !== undefined && {
        urlImagem: urlImagemNormalizada,
      }),
      ...(preco !== undefined && { preco: new Prisma.Decimal(preco) }),
    };

    try {
      return await this.prisma.product.update({
        where: { id: productId },
        data,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Já existe um produto com estes dados');
        }
      }

      throw error;
    }
  }

  async remove(id: number) {
    const productId = this.validateId(id);

    await this.findOne(productId);

    try {
      await this.prisma.product.delete({
        where: { id: productId },
      });

      return { message: 'Produto removido com sucesso' };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2003') {
          throw new ConflictException(
            'Não é possível remover o produto pois ele está associado a pedidos',
          );
        }
      }

      throw error;
    }
  }
}