import { Receita, PrismaClient } from "@prisma/client";
import { CreateReceitaInput } from "../schemas/receita.schema";

export interface IReceitaRepository {
  create(clienteId: string, data: CreateReceitaInput): Promise<Receita>;
  findMany(clienteId: string): Promise<Receita[]>;
  findById(id: string, clienteId: string): Promise<Receita | null>;
}

export class ReceitaRepository implements IReceitaRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(clienteId: string, data: CreateReceitaInput): Promise<Receita> {
    return this.prisma.receita.create({ data: { clienteId, ...data } });
  }

  async findMany(clienteId: string): Promise<Receita[]> {
    return this.prisma.receita.findMany({
      where: { clienteId },
      orderBy: { dataExame: "desc" },
    });
  }

  async findById(id: string, clienteId: string): Promise<Receita | null> {
    return this.prisma.receita.findFirst({ where: { id, clienteId } });
  }
}
