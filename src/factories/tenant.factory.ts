import { prisma } from "../lib/prisma";
import { TenantRepository } from "../repositories/tenant.repository";
import { TenantService } from "../services/tenant.service";

export function makeTenantService(): TenantService {
  const repository = new TenantRepository(prisma);
  return new TenantService(repository);
}
