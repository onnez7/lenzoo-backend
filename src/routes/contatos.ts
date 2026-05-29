import { FastifyPluginAsync } from "fastify";
import { createContatoSchema } from "../schemas/contato.schema";
import { tenantQuerySchema } from "../schemas/cliente.schema";
import { makeContatoService } from "../factories/contato.factory";

const contatosRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeContatoService();

  fastify.post("/clientes/:clienteId/contatos", async (request, reply) => {
    const { clienteId } = request.params as { clienteId: string };
    const queryParse = tenantQuerySchema.safeParse(request.query);
    if (!queryParse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: queryParse.error.flatten() });
    }
    const bodyParse = createContatoSchema.safeParse(request.body);
    if (!bodyParse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: bodyParse.error.flatten() });
    }
    try {
      const contato = await service.create(clienteId, queryParse.data.tenantId, bodyParse.data);
      if (!contato) return reply.status(404).send({ error: "Cliente não encontrado" });
      return reply.status(201).send(contato);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.get("/clientes/:clienteId/contatos", async (request, reply) => {
    const { clienteId } = request.params as { clienteId: string };
    const parse = tenantQuerySchema.safeParse(request.query);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const contatos = await service.findMany(clienteId, parse.data.tenantId);
      if (!contatos) return reply.status(404).send({ error: "Cliente não encontrado" });
      return reply.send(contatos);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.delete("/clientes/:clienteId/contatos/:id", async (request, reply) => {
    const { clienteId, id } = request.params as { clienteId: string; id: string };
    const parse = tenantQuerySchema.safeParse(request.query);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const contato = await service.delete(id, clienteId, parse.data.tenantId);
      if (!contato) return reply.status(404).send({ error: "Contato não encontrado" });
      return reply.send(contato);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });
};

export default contatosRoutes;
