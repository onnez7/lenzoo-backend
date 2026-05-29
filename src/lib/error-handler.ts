import { FastifyInstance, FastifyError } from "fastify";
import { ZodError } from "zod";

/**
 * Handler global de erros. Centraliza o tratamento que antes
 * estava duplicado em try/catch nas rotas:
 *  - ZodError       -> 400 com os campos inválidos
 *  - erro com statusCode < 500 -> repassa o status (ex.: 4xx de plugins)
 *  - qualquer outro -> 500 (logado)
 */
export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error: FastifyError, request, reply) => {
    if (error instanceof ZodError) {
      return reply
        .status(400)
        .send({ error: "Dados inválidos", details: error.flatten() });
    }

    if (typeof error.statusCode === "number" && error.statusCode < 500) {
      return reply.status(error.statusCode).send({ error: error.message });
    }

    request.log.error(error);
    return reply.status(500).send({ error: "Erro interno do servidor" });
  });
}
