import { Contato } from "@prisma/client";
import { IContatoRepository } from "../repositories/contato.repository";
import { IClienteRepository } from "../repositories/cliente.repository";
import { CreateContatoInput } from "../schemas/contato.schema";

export class ContatoService {
  constructor(
    private readonly contatoRepository: IContatoRepository,
    private readonly clienteRepository: IClienteRepository,
  ) {}

  async create(
    clienteId: string,
    tenantId: string,
    data: CreateContatoInput,
  ): Promise<Contato | null> {
    const cliente = await this.clienteRepository.findById(clienteId, tenantId);
    if (!cliente) return null;
    return this.contatoRepository.create(clienteId, data);
  }

  async findMany(clienteId: string, tenantId: string): Promise<Contato[] | null> {
    const cliente = await this.clienteRepository.findById(clienteId, tenantId);
    if (!cliente) return null;
    return this.contatoRepository.findMany(clienteId);
  }

  async delete(
    id: string,
    clienteId: string,
    tenantId: string,
  ): Promise<Contato | null> {
    const cliente = await this.clienteRepository.findById(clienteId, tenantId);
    if (!cliente) return null;
    return this.contatoRepository.delete(id, clienteId);
  }
}
