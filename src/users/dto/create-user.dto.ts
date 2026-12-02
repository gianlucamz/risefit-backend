import { z } from 'zod';

const urlFotoSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('data:image/') ||
      val.startsWith('http://') ||
      val.startsWith('https://') ||
      val.startsWith('/'),
    'URL ou imagem da foto inválida',
  )
  .nullable()
  .optional();

export const createUserAddressSchema = z.object({
  cep: z.string().min(8, 'CEP inválido').max(9),
  estado: z.string().length(2, 'Estado deve ter 2 letras'),
  cidade: z.string().min(1, 'Cidade é obrigatória').max(100),
  bairro: z.string().min(1, 'Bairro é obrigatório').max(100),
  rua: z.string().min(1, 'Rua é obrigatória').max(150),
  numero: z.string().min(1, 'Número é obrigatório').max(20),
  complemento: z.string().max(100).optional(),
});

export const createUserSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório').max(100),
  email: z.string().email('E-mail inválido').max(150),
  senha: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres').max(255),
  dataNascimento: z.string().min(1, 'Data de nascimento é obrigatória'),
  telefone: z.string().min(1, 'Telefone é obrigatório').max(20),
  cpf: z.string().max(14).optional(),
  sexo: z.string().max(20).optional(),
  urlFoto: urlFotoSchema,
  cargo: z.enum(['ALUNO', 'PROFISSIONAL', 'ADMIN']).optional(),
  planoId: z.number().int().positive().optional(),
  endereco: createUserAddressSchema.optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;