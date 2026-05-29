import { z } from "zod";

export const createClienteSchema = z
  .object({
    tenantId: z.string().uuid("tenantId deve ser um UUID válido"),
    nomeCompleto: z.string().min(1, "Nome completo é obrigatório"),
    cpfCnpj: z.string().optional(),
    dataNascimento: z.coerce.date().optional(),
    tipoPessoa: z.enum(["PF", "PJ"]).optional(),
  })
  .strict();

export const updateClienteSchema = z
  .object({
    nomeCompleto: z.string().min(1, "Nome completo é obrigatório").optional(),
    cpfCnpj: z.string().optional(),
    dataNascimento: z.coerce.date().optional(),
    tipoPessoa: z.enum(["PF", "PJ"]).optional(),
    observacoes: z.string().optional(),
  })
  .strict();

export const listClientesQuerySchema = z
  .object({
    tenantId: z.string().uuid("tenantId deve ser um UUID válido"),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  })
  .strict();

export const tenantQuerySchema = z
  .object({
    tenantId: z.string().uuid("tenantId deve ser um UUID válido"),
  })
  .strict();

export type CreateClienteInput = z.infer<typeof createClienteSchema>;
export type UpdateClienteInput = z.infer<typeof updateClienteSchema>;
export type ListClientesQuery = z.infer<typeof listClientesQuerySchema>;
export type TenantQuery = z.infer<typeof tenantQuerySchema>;
