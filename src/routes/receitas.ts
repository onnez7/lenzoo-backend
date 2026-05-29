import { FastifyPluginAsync } from "fastify";
import { createReceitaSchema } from "../schemas/receita.schema";
import { tenantQuerySchema } from "../schemas/cliente.schema";
import { makeReceitaService } from "../factories/receita.factory";

const receitasRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeReceitaService();

  fastify.post("/clientes/:clienteId/receitas", async (request, reply) => {
    const { clienteId } = request.params as { clienteId: string };
    const queryParse = tenantQuerySchema.safeParse(request.query);
    if (!queryParse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: queryParse.error.flatten() });
    }
    const bodyParse = createReceitaSchema.safeParse(request.body);
    if (!bodyParse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: bodyParse.error.flatten() });
    }
    try {
      const receita = await service.create(clienteId, queryParse.data.tenantId, bodyParse.data);
      if (!receita) return reply.status(404).send({ error: "Cliente não encontrado" });
      return reply.status(201).send(receita);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.get("/clientes/:clienteId/receitas", async (request, reply) => {
    const { clienteId } = request.params as { clienteId: string };
    const parse = tenantQuerySchema.safeParse(request.query);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const receitas = await service.findMany(clienteId, parse.data.tenantId);
      if (!receitas) return reply.status(404).send({ error: "Cliente não encontrado" });
      return reply.send(receitas);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.get("/clientes/:clienteId/receitas/:id", async (request, reply) => {
    const { clienteId, id } = request.params as { clienteId: string; id: string };
    const parse = tenantQuerySchema.safeParse(request.query);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const receita = await service.findById(id, clienteId, parse.data.tenantId);
      if (!receita) return reply.status(404).send({ error: "Receita não encontrada" });
      return reply.send(receita);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });
};

export default receitasRoutes;
