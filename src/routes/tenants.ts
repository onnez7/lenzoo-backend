import { FastifyPluginAsync } from "fastify";
import { updateTenantSchema } from "../schemas/tenant.schema";
import { makeTenantService } from "../factories/tenant.factory";

const tenantsRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeTenantService();

  fastify.get("/tenants/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    if (id !== request.user.tenantId) {
      return reply.status(403).send({ error: "Acesso negado a outra ótica" });
    }
    const tenant = await service.findById(id);
    if (!tenant) return reply.status(404).send({ error: "Tenant não encontrado" });
    return reply.send(tenant);
  });

  fastify.patch("/tenants/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    if (id !== request.user.tenantId) {
      return reply.status(403).send({ error: "Acesso negado a outra ótica" });
    }
    const data = updateTenantSchema.parse(request.body);
    const tenant = await service.update(id, data);
    if (!tenant) return reply.status(404).send({ error: "Tenant não encontrado" });
    return reply.send(tenant);
  });
};

export default tenantsRoutes;
