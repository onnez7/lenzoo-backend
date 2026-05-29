import { prisma } from "../lib/prisma";
import { ReceitaRepository } from "../repositories/receita.repository";
import { ClienteRepository } from "../repositories/cliente.repository";
import { ReceitaService } from "../services/receita.service";

export function makeReceitaService(): ReceitaService {
  const receitaRepository = new ReceitaRepository(prisma);
  const clienteRepository = new ClienteRepository(prisma);
  return new ReceitaService(receitaRepository, clienteRepository);
}
