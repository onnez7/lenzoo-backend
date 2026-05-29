import { z } from "zod";

export const createTenantSchema = z
  .object({
    nome: z.string().min(1, "Nome é obrigatório"),
  })
  .strict();

export const updateTenantSchema = z
  .object({
    nome: z.string().min(1, "Nome é obrigatório").optional(),
  })
  .strict();

export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type UpdateTenantInput = z.infer<typeof updateTenantSchema>;
