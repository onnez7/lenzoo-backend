import Fastify, { FastifyInstance } from "fastify";
import tenantsRoutes from "./routes/tenants";
import clientesRoutes from "./routes/clientes";
import contatosRoutes from "./routes/contatos";
import receitasRoutes from "./routes/receitas";

interface BuildAppOptions {
  logger?: boolean;
}

export function buildApp({ logger = false }: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({ logger });
  app.register(tenantsRoutes);
  app.register(clientesRoutes);
  app.register(contatosRoutes);
  app.register(receitasRoutes);
  return app;
}
