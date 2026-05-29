import { Receita } from "@prisma/client";
import { IReceitaRepository } from "../repositories/receita.repository";
import { IClienteRepository } from "../repositories/cliente.repository";
import { CreateReceitaInput } from "../schemas/receita.schema";

export class ReceitaService {
  constructor(
    private readonly receitaRepository: IReceitaRepository,
    private readonly clienteRepository: IClienteRepository,
  ) {}

  async create(
    clienteId: string,
    tenantId: string,
    data: CreateReceitaInput,
  ): Promise<Receita | null> {
    const cliente = await this.clienteRepository.findById(clienteId, tenantId);
    if (!cliente) return null;
    return this.receitaRepository.create(clienteId, data);
  }

  async findMany(clienteId: string, tenantId: string): Promise<Receita[] | null> {
    const cliente = await this.clienteRepository.findById(clienteId, tenantId);
    if (!cliente) return null;
    return this.receitaRepository.findMany(clienteId);
  }

  async findById(
    id: string,
    clienteId: string,
    tenantId: string,
  ): Promise<Receita | null> {
    const cliente = await this.clienteRepository.findById(clienteId, tenantId);
    if (!cliente) return null;
    return this.receitaRepository.findById(id, clienteId);
  }
}
