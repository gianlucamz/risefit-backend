import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  ValidationPipe,
  UsePipes,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { ProductsService } from './products.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

const PASTA_PRODUTOS = join(process.cwd(), 'uploads', 'produtos');

const storageConfig = diskStorage({
  destination: (_req, _file, cb) => {
    mkdirSync(PASTA_PRODUTOS, { recursive: true });
    cb(null, PASTA_PRODUTOS);
  },
  filename: (_req, file, cb) => {
    const ext = extname(file.originalname).toLowerCase() || '.jpg';
    const unico = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, unico);
  },
});

const fileFilterConfig = (
  _req: unknown,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
) => {
  if (!file.mimetype.startsWith('image/')) {
    cb(new BadRequestException('Apenas arquivos de imagem são permitidos'), false);
    return;
  }
  cb(null, true);
};

@Controller('products')
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class ProductsController {
  constructor(private readonly productsService: ProductsService) { }

  @Post()
  @UseInterceptors(
    FileInterceptor('imagem', {
      storage: storageConfig,
      fileFilter: fileFilterConfig,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  create(
    @Body() dto: CreateProductDto,
    @UploadedFile() arquivo?: Express.Multer.File,
  ) {
    const urlImagem = arquivo
      ? `/uploads/produtos/${arquivo.filename}`
      : dto.urlImagem;
    return this.productsService.create({ ...dto, urlImagem });
  }

  @Get()
  findAll(@Query('incluirInativos') incluirInativos?: string) {
    return this.productsService.findAll(incluirInativos === 'true');
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  @UseInterceptors(
    FileInterceptor('imagem', {
      storage: storageConfig,
      fileFilter: fileFilterConfig,
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
    @UploadedFile() arquivo?: Express.Multer.File,
  ) {
    const urlImagem = arquivo
      ? `/uploads/produtos/${arquivo.filename}`
      : dto.urlImagem;
    return this.productsService.update(id, { ...dto, urlImagem });
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}