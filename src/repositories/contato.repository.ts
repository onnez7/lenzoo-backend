import { Contato, PrismaClient } from "@prisma/client";
import { CreateContatoInput } from "../schemas/contato.schema";

export interface IContatoRepository {
  create(clienteId: string, data: CreateContatoInput): Promise<Contato>;
  findMany(clienteId: string): Promise<Contato[]>;
  delete(id: string, clienteId: string): Promise<Contato | null>;
}

export class ContatoRepository implements IContatoRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(clienteId: string, data: CreateContatoInput): Promise<Contato> {
    return this.prisma.contato.create({ data: { clienteId, ...data } });
  }

  async findMany(clienteId: string): Promise<Contato[]> {
    return this.prisma.contato.findMany({ where: { clienteId } });
  }

  async delete(id: string, clienteId: string): Promise<Contato | null> {
    const contato = await this.prisma.contato.findFirst({ where: { id, clienteId } });
    if (!contato) return null;
    await this.prisma.contato.delete({ where: { id } });
    return contato;
  }
}
