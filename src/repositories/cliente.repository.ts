import { Cliente, PrismaClient } from "@prisma/client";
import { CreateClienteInput, UpdateClienteInput } from "../schemas/cliente.schema";

export interface FindManyResult {
  data: Cliente[];
  total: number;
}

export interface IClienteRepository {
  create(tenantId: string, data: CreateClienteInput): Promise<Cliente>;
  findMany(tenantId: string, page: number, limit: number): Promise<FindManyResult>;
  findById(id: string, tenantId: string): Promise<Cliente | null>;
  update(id: string, tenantId: string, data: UpdateClienteInput): Promise<Cliente | null>;
  softDelete(id: string, tenantId: string): Promise<Cliente | null>;
}

export class ClienteRepository implements IClienteRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(tenantId: string, data: CreateClienteInput): Promise<Cliente> {
    return this.prisma.cliente.create({ data: { ...data, tenantId } });
  }

  async findMany(tenantId: string, page: number, limit: number): Promise<FindManyResult> {
    const where = { tenantId, ativo: true };
    const [data, total] = await Promise.all([
      this.prisma.cliente.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.cliente.count({ where }),
    ]);
    return { data, total };
  }

  async findById(id: string, tenantId: string): Promise<Cliente | null> {
    return this.prisma.cliente.findFirst({ where: { id, tenantId } });
  }

  async update(id: string, tenantId: string, data: UpdateClienteInput): Promise<Cliente | null> {
    const existing = await this.prisma.cliente.findFirst({ where: { id, tenantId } });
    if (!existing) return null;
    return this.prisma.cliente.update({ where: { id }, data });
  }

  async softDelete(id: string, tenantId: string): Promise<Cliente | null> {
    const existing = await this.prisma.cliente.findFirst({ where: { id, tenantId } });
    if (!existing) return null;
    return this.prisma.cliente.update({ where: { id }, data: { ativo: false } });
  }
}
