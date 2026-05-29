import { FastifyPluginAsync } from "fastify";
import { createContatoSchema } from "../schemas/contato.schema";
import { makeContatoService } from "../factories/contato.factory";

const contatosRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeContatoService();

  fastify.post("/clientes/:clienteId/contatos", async (request, reply) => {
    const { clienteId } = request.params as { clienteId: string };
    const data = createContatoSchema.parse(request.body);
    const contato = await service.create(clienteId, request.user.tenantId, data);
    if (!contato) return reply.status(404).send({ error: "Cliente não encontrado" });
    return reply.status(201).send(contato);
  });

  fastify.get("/clientes/:clienteId/contatos", async (request, reply) => {
    const { clienteId } = request.params as { clienteId: string };
    const contatos = await service.findMany(clienteId, request.user.tenantId);
    if (!contatos) return reply.status(404).send({ error: "Cliente não encontrado" });
    return reply.send(contatos);
  });

  fastify.delete("/clientes/:clienteId/contatos/:id", async (request, reply) => {
    const { clienteId, id } = request.params as { clienteId: string; id: string };
    const contato = await service.delete(id, clienteId, request.user.tenantId);
    if (!contato) return reply.status(404).send({ error: "Contato não encontrado" });
    return reply.send(contato);
  });
};

export default contatosRoutes;
