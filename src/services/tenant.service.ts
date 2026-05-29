import { Tenant } from "@prisma/client";
import { ITenantRepository } from "../repositories/tenant.repository";
import { CreateTenantInput, UpdateTenantInput } from "../schemas/tenant.schema";

export class TenantService {
  constructor(private readonly repository: ITenantRepository) {}

  async create(data: CreateTenantInput): Promise<Tenant> {
    return this.repository.create(data);
  }

  async findById(id: string): Promise<Tenant | null> {
    return this.repository.findById(id);
  }

  async update(id: string, data: UpdateTenantInput): Promise<Tenant | null> {
    return this.repository.update(id, data);
  }
}
