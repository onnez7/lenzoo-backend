import "@fastify/jwt";

export interface JwtPayload {
  sub: string; // id do usuário
  tenantId: string; // isolamento multi-tenant
  role: string; // ADMIN | FUNCIONARIO
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: JwtPayload;
    user: JwtPayload;
  }
}
