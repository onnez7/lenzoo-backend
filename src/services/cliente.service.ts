import { Cliente } from "@prisma/client";
import { IClienteRepository, FindManyResult } from "../repositories/cliente.repository";
import { CreateClienteInput, UpdateClienteInput } from "../schemas/cliente.schema";

export class ClienteService {
  constructor(private readonly repository: IClienteRepository) {}

  async create(tenantId: string, data: CreateClienteInput): Promise<Cliente> {
    return this.repository.create(tenantId, data);
  }

  async findMany(tenantId: string, page: number, limit: number): Promise<FindManyResult> {
    return this.repository.findMany(tenantId, page, limit);
  }

  async findById(id: string, tenantId: string): Promise<Cliente | null> {
    return this.repository.findById(id, tenantId);
  }

  async update(id: string, tenantId: string, data: UpdateClienteInput): Promise<Cliente | null> {
    return this.repository.update(id, tenantId, data);
  }

  async softDelete(id: string, tenantId: string): Promise<Cliente | null> {
    return this.repository.softDelete(id, tenantId);
  }
}
