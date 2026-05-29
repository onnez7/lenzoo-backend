import bcrypt from "bcryptjs";
import { Usuario, Tenant } from "@prisma/client";
import { IUsuarioRepository } from "../repositories/usuario.repository";
import { RegisterInput, LoginInput } from "../schemas/auth.schema";

const SALT_ROUNDS = 10;

export class AuthService {
  constructor(private readonly repository: IUsuarioRepository) {}

  /**
   * Onboarding de uma nova ótica: cria o Tenant e seu primeiro
   * usuário ADMIN atomicamente. Retorna null se o e-mail já existe.
   */
  async register(
    data: RegisterInput,
  ): Promise<{ tenant: Tenant; usuario: Usuario } | null> {
    const existing = await this.repository.findByEmail(data.email);
    if (existing) return null;

    const senhaHash = await bcrypt.hash(data.senha, SALT_ROUNDS);
    return this.repository.createTenantWithAdmin({
      nomeOtica: data.nomeOtica,
      nome: data.nome,
      email: data.email,
      senhaHash,
    });
  }

  /**
   * Valida as credenciais de login. Retorna o usuário quando
   * e-mail existe, está ativo e a senha confere; senão null.
   */
  async validateLogin(data: LoginInput): Promise<Usuario | null> {
    const usuario = await this.repository.findByEmail(data.email);
    if (!usuario || !usuario.ativo) return null;

    const senhaConfere = await bcrypt.compare(data.senha, usuario.senhaHash);
    if (!senhaConfere) return null;

    return usuario;
  }
}
