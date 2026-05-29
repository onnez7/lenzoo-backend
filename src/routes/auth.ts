import { FastifyPluginAsync } from "fastify";
import { Usuario } from "@prisma/client";
import { registerSchema, loginSchema } from "../schemas/auth.schema";
import { makeAuthService } from "../factories/auth.factory";

/** Remove o hash da senha antes de devolver o usuário na resposta. */
function toPublicUsuario(usuario: Usuario) {
  const { senhaHash: _senhaHash, ...safe } = usuario;
  return safe;
}

const authRoutes: FastifyPluginAsync = async (fastify) => {
  const service = makeAuthService();

  // Onboarding: cria a ótica + primeiro ADMIN e já devolve o token.
  fastify.post("/auth/register", async (request, reply) => {
    const data = registerSchema.parse(request.body);

    const result = await service.register(data);
    if (!result) {
      return reply.status(409).send({ error: "E-mail já cadastrado" });
    }

    const { tenant, usuario } = result;
    const token = fastify.jwt.sign({
      sub: usuario.id,
      tenantId: usuario.tenantId,
      role: usuario.role,
    });

    return reply.status(201).send({
      token,
      tenant,
      usuario: toPublicUsuario(usuario),
    });
  });

  // Login: valida credenciais e emite o token.
  fastify.post("/auth/login", async (request, reply) => {
    const data = loginSchema.parse(request.body);

    const usuario = await service.validateLogin(data);
    if (!usuario) {
      return reply.status(401).send({ error: "Credenciais inválidas" });
    }

    const token = fastify.jwt.sign({
      sub: usuario.id,
      tenantId: usuario.tenantId,
      role: usuario.role,
    });

    return reply.send({ token, usuario: toPublicUsuario(usuario) });
  });
};

export default authRoutes;
