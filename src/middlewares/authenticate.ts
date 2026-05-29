import { FastifyRequest, FastifyReply } from "fastify";

/**
 * Hook onRequest que valida o JWT e popula `request.user`
 * com { sub, tenantId, role }. Bloqueia a requisição com 401
 * quando o token está ausente ou inválido.
 */
export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    return reply.status(401).send({ error: "Token inválido ou ausente" });
  }
}
