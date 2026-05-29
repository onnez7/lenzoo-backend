import { FastifyPluginAsync } from "fastify";
import {
  createClienteSchema,
  updateClienteSchema,
  listClientesQuerySchema,
  tenantQuerySchema,
} from "../schemas/cliente.schema";
import { makeClienteService } from "../factories/cliente.factory";

const clientesRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeClienteService();

  fastify.post("/clientes", async (request, reply) => {
    const parse = createClienteSchema.safeParse(request.body);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const cliente = await service.create(parse.data);
      return reply.status(201).send(cliente);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.get("/clientes", async (request, reply) => {
    const parse = listClientesQuerySchema.safeParse(request.query);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const { tenantId, page, limit } = parse.data;
      const { data, total } = await service.findMany(tenantId, page, limit);
      return reply.send({
        data,
        meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.get("/clientes/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const parse = tenantQuerySchema.safeParse(request.query);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const cliente = await service.findById(id, parse.data.tenantId);
      if (!cliente) return reply.status(404).send({ error: "Cliente não encontrado" });
      return reply.send(cliente);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.patch("/clientes/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const queryParse = tenantQuerySchema.safeParse(request.query);
    if (!queryParse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: queryParse.error.flatten() });
    }
    const bodyParse = updateClienteSchema.safeParse(request.body);
    if (!bodyParse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: bodyParse.error.flatten() });
    }
    try {
      const cliente = await service.update(id, queryParse.data.tenantId, bodyParse.data);
      if (!cliente) return reply.status(404).send({ error: "Cliente não encontrado" });
      return reply.send(cliente);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.delete("/clientes/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const parse = tenantQuerySchema.safeParse(request.query);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const cliente = await service.softDelete(id, parse.data.tenantId);
      if (!cliente) return reply.status(404).send({ error: "Cliente não encontrado" });
      return reply.send(cliente);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });
};

export default clientesRoutes;
