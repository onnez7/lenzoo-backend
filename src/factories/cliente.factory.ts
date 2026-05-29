import { prisma } from "../lib/prisma";
import { ClienteRepository } from "../repositories/cliente.repository";
import { ClienteService } from "../services/cliente.service";

export function makeClienteService(): ClienteService {
  const repository = new ClienteRepository(prisma);
  return new ClienteService(repository);
}
