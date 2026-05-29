import { z } from "zod";

export const createReceitaSchema = z
  .object({
    dataExame: z.coerce.date(),
    medico: z.string().optional(),
    crm: z.string().optional(),
    // Olho Direito (OD) — aceita graus negativos e positivos, ex: -1.25, +0.50
    esfericoOd: z.number().optional(),
    cilindricoOd: z.number().optional(),
    eixoOd: z.number().int().optional(),
    dnpOd: z.number().optional(),
    // Olho Esquerdo (OE)
    esfericoOe: z.number().optional(),
    cilindricoOe: z.number().optional(),
    eixoOe: z.number().int().optional(),
    dnpOe: z.number().optional(),
    // Adição (lentes multifocais)
    adicao: z.number().optional(),
    observacoes: z.string().optional(),
  })
  .strict();

export type CreateReceitaInput = z.infer<typeof createReceitaSchema>;
