import { prisma } from "../lib/prisma";
import { ContatoRepository } from "../repositories/contato.repository";
import { ClienteRepository } from "../repositories/cliente.repository";
import { ContatoService } from "../services/contato.service";

export function makeContatoService(): ContatoService {
  const contatoRepository = new ContatoRepository(prisma);
  const clienteRepository = new ClienteRepository(prisma);
  return new ContatoService(contatoRepository, clienteRepository);
}
