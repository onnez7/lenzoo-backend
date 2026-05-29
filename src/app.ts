import Fastify, { FastifyInstance } from "fastify";
import jwt from "@fastify/jwt";
import { env } from "./lib/env";
import { registerErrorHandler } from "./lib/error-handler";
import { authenticate } from "./middlewares/authenticate";
import authRoutes from "./routes/auth";
import tenantsRoutes from "./routes/tenants";
import clientesRoutes from "./routes/clientes";
import contatosRoutes from "./routes/contatos";
import receitasRoutes from "./routes/receitas";

interface BuildAppOptions {
  logger?: boolean;
}

export function buildApp({ logger = false }: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({ logger });

  app.register(jwt, {
    secret: env.JWT_SECRET,
    sign: { expiresIn: "7d" },
  });

  registerErrorHandler(app);

  // Rotas públicas (sem token)
  app.register(authRoutes);

  // Rotas protegidas: exigem JWT válido; tenantId vem do token
  app.register(async (protectedScope) => {
    protectedScope.addHook("onRequest", authenticate);
    protectedScope.register(tenantsRoutes);
    protectedScope.register(clientesRoutes);
    protectedScope.register(contatosRoutes);
    protectedScope.register(receitasRoutes);
  });

  return app;
}
