import { prisma } from "../lib/prisma";
import { UsuarioRepository } from "../repositories/usuario.repository";
import { AuthService } from "../services/auth.service";

export function makeAuthService(): AuthService {
  const repository = new UsuarioRepository(prisma);
  return new AuthService(repository);
}
