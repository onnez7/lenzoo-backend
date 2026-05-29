import { FastifyPluginAsync } from "fastify";
import {
  createClienteSchema,
  updateClienteSchema,
  listClientesQuerySchema,
} from "../schemas/cliente.schema";
import { makeClienteService } from "../factories/cliente.factory";

const clientesRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeClienteService();

  fastify.post("/clientes", async (request, reply) => {
    const data = createClienteSchema.parse(request.body);
    const cliente = await service.create(request.user.tenantId, data);
    return reply.status(201).send(cliente);
  });

  fastify.get("/clientes", async (request, reply) => {
    const { page, limit } = listClientesQuerySchema.parse(request.query);
    const { data, total } = await service.findMany(request.user.tenantId, page, limit);
    return reply.send({
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  });

  fastify.get("/clientes/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const cliente = await service.findById(id, request.user.tenantId);
    if (!cliente) return reply.status(404).send({ error: "Cliente não encontrado" });
    return reply.send(cliente);
  });

  fastify.patch("/clientes/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = updateClienteSchema.parse(request.body);
    const cliente = await service.update(id, request.user.tenantId, data);
    if (!cliente) return reply.status(404).send({ error: "Cliente não encontrado" });
    return reply.send(cliente);
  });

  fastify.delete("/clientes/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const cliente = await service.softDelete(id, request.user.tenantId);
    if (!cliente) return reply.status(404).send({ error: "Cliente não encontrado" });
    return reply.send(cliente);
  });
};

export default clientesRoutes;
