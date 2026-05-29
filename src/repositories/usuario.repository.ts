import { Usuario, Tenant, PrismaClient } from "@prisma/client";

export interface OnboardData {
  nomeOtica: string;
  nome: string;
  email: string;
  senhaHash: string;
}

export interface IUsuarioRepository {
  createTenantWithAdmin(
    data: OnboardData,
  ): Promise<{ tenant: Tenant; usuario: Usuario }>;
  findByEmail(email: string): Promise<Usuario | null>;
  findById(id: string): Promise<Usuario | null>;
}

export class UsuarioRepository implements IUsuarioRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createTenantWithAdmin(
    data: OnboardData,
  ): Promise<{ tenant: Tenant; usuario: Usuario }> {
    return this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({ data: { nome: data.nomeOtica } });
      const usuario = await tx.usuario.create({
        data: {
          tenantId: tenant.id,
          nome: data.nome,
          email: data.email,
          senhaHash: data.senhaHash,
          role: "ADMIN",
        },
      });
      return { tenant, usuario };
    });
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    return this.prisma.usuario.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<Usuario | null> {
    return this.prisma.usuario.findUnique({ where: { id } });
  }
}
