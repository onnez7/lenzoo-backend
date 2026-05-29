import { FastifyPluginAsync } from "fastify";
import { createReceitaSchema } from "../schemas/receita.schema";
import { makeReceitaService } from "../factories/receita.factory";

const receitasRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeReceitaService();

  fastify.post("/clientes/:clienteId/receitas", async (request, reply) => {
    const { clienteId } = request.params as { clienteId: string };
    const data = createReceitaSchema.parse(request.body);
    const receita = await service.create(clienteId, request.user.tenantId, data);
    if (!receita) return reply.status(404).send({ error: "Cliente não encontrado" });
    return reply.status(201).send(receita);
  });

  fastify.get("/clientes/:clienteId/receitas", async (request, reply) => {
    const { clienteId } = request.params as { clienteId: string };
    const receitas = await service.findMany(clienteId, request.user.tenantId);
    if (!receitas) return reply.status(404).send({ error: "Cliente não encontrado" });
    return reply.send(receitas);
  });

  fastify.get("/clientes/:clienteId/receitas/:id", async (request, reply) => {
    const { clienteId, id } = request.params as { clienteId: string; id: string };
    const receita = await service.findById(id, clienteId, request.user.tenantId);
    if (!receita) return reply.status(404).send({ error: "Receita não encontrada" });
    return reply.send(receita);
  });
};

export default receitasRoutes;
