import { FastifyPluginAsync } from "fastify";
import { createTenantSchema, updateTenantSchema } from "../schemas/tenant.schema";
import { makeTenantService } from "../factories/tenant.factory";

const tenantsRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeTenantService();

  fastify.post("/tenants", async (request, reply) => {
    const parse = createTenantSchema.safeParse(request.body);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const tenant = await service.create(parse.data);
      return reply.status(201).send(tenant);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.get("/tenants/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      const tenant = await service.findById(id);
      if (!tenant) return reply.status(404).send({ error: "Tenant não encontrado" });
      return reply.send(tenant);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });

  fastify.patch("/tenants/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const parse = updateTenantSchema.safeParse(request.body);
    if (!parse.success) {
      return reply.status(400).send({ error: "Dados inválidos", details: parse.error.flatten() });
    }
    try {
      const tenant = await service.update(id, parse.data);
      if (!tenant) return reply.status(404).send({ error: "Tenant não encontrado" });
      return reply.send(tenant);
    } catch (err) {
      fastify.log.error(err);
      return reply.status(500).send({ error: "Erro interno do servidor" });
    }
  });
};

export default tenantsRoutes;
