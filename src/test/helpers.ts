import { prisma } from "../lib/prisma";

export async function cleanDatabase(): Promise<void> {
  await prisma.receita.deleteMany();
  await prisma.contato.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.tenant.deleteMany();
}
