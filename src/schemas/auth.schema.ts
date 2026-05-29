import { z } from "zod";

export const registerSchema = z
  .object({
    nomeOtica: z.string().min(1, "Nome da ótica é obrigatório"),
    nome: z.string().min(1, "Nome do usuário é obrigatório"),
    email: z.string().email("E-mail inválido"),
    senha: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().email("E-mail inválido"),
    senha: z.string().min(1, "Senha é obrigatória"),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
