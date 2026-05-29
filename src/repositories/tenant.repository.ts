import { Tenant, PrismaClient } from "@prisma/client";
import { CreateTenantInput, UpdateTenantInput } from "../schemas/tenant.schema";
import { isNotFoundError } from "../lib/prisma-errors";

export interface ITenantRepository {
  create(data: CreateTenantInput): Promise<Tenant>;
  findById(id: string): Promise<Tenant | null>;
  update(id: string, data: UpdateTenantInput): Promise<Tenant | null>;
}

export class TenantRepository implements ITenantRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateTenantInput): Promise<Tenant> {
    return this.prisma.tenant.create({ data });
  }

  async findById(id: string): Promise<Tenant | null> {
    return this.prisma.tenant.findUnique({ where: { id } });
  }

  async update(id: string, data: UpdateTenantInput): Promise<Tenant | null> {
    try {
      return await this.prisma.tenant.update({ where: { id }, data });
    } catch (err) {
      if (isNotFoundError(err)) return null;
      throw err;
    }
  }
}
