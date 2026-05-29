import { FastifyInstance } from "fastify";
import { Tenant, Usuario } from "@prisma/client";
import { prisma } from "../lib/prisma";

export async function cleanDatabase(): Promise<void> {
  await prisma.receita.deleteMany();
  await prisma.contato.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.tenant.deleteMany();
}

let emailCounter = 0;

export interface AuthContext {
  tenant: Tenant;
  usuario: Usuario;
  token: string;
  headers: { authorization: string };
}

/**
 * Cria um tenant + usuário e assina um JWT válido, devolvendo
 * os headers prontos para as requisições autenticadas nos testes.
 */
export async function createAuthContext(
  app: FastifyInstance,
  role = "ADMIN",
): Promise<AuthContext> {
  const tenant = await prisma.tenant.create({ data: { nome: "Ótica Seed" } });
  const usuario = await prisma.usuario.create({
    data: {
      tenantId: tenant.id,
      nome: "Admin Seed",
      email: `seed${++emailCounter}-${Date.now()}@test.com`,
      senhaHash: "hash-fake",
      role,
    },
  });
  const token = app.jwt.sign({ sub: usuario.id, tenantId: tenant.id, role });
  return { tenant, usuario, token, headers: { authorization: `Bearer ${token}` } };
}
