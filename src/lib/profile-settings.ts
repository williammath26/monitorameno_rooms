import { z } from 'zod';

export const profileNameSchema = z.string().trim().min(1, 'Informe seu nome.').max(100, 'Use até 100 caracteres.');
export const profilePasswordSchema = z.object({
  password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres.'),
  confirm: z.string(),
}).refine(value => value.password === value.confirm, { message: 'As senhas devem ser iguais.', path: ['confirm'] });