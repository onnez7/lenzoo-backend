import { z } from "zod";

export const createContatoSchema = z
  .object({
    tipo: z.enum(["TELEFONE", "EMAIL", "WHATSAPP"]),
    valor: z.string().min(1, "Valor é obrigatório"),
    identificacao: z.string().optional(),
    aceitaWhatsapp: z.boolean().default(false),
    aceitaSms: z.boolean().default(false),
  })
  .strict();

export type CreateContatoInput = z.infer<typeof createContatoSchema>;
