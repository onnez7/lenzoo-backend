import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase } from "../src/test/helpers";

describe("Auth", () => {
  const app = buildApp();

  beforeAll(async () => { await app.ready(); });
  afterAll(async () => { await cleanDatabase(); await app.close(); });
  beforeEach(async () => { await cleanDatabase(); });

  // -----------------------------------------------------------------------
  // POST /auth/register  (onboarding: cria ótica + admin)
  // -----------------------------------------------------------------------

  it("POST /auth/register — deve criar ótica + admin e retornar 201 com token, tenant e usuario sem senha", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { nomeOtica: "Ótica Nova", nome: "Dono", email: "dono@otica.com", senha: "senha123" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.token).toBeDefined();
    expect(body.tenant.id).toBeDefined();
    expect(body.usuario.email).toBe("dono@otica.com");
    expect(body.usuario.role).toBe("ADMIN");
    expect(body.usuario.senhaHash).toBeUndefined();
  });

  it("POST /auth/register — deve retornar 409 quando o e-mail já está cadastrado", async () => {
    const payload = { nomeOtica: "X", nome: "Y", email: "dup@otica.com", senha: "senha123" };
    await app.inject({ method: "POST", url: "/auth/register", payload });
    const res = await app.inject({ method: "POST", url: "/auth/register", payload });
    expect(res.statusCode).toBe(409);
  });

  it("POST /auth/register — deve retornar 400 quando a senha é muito curta", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { nomeOtica: "X", nome: "Y", email: "a@a.com", senha: "123" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.senha).toBeDefined();
  });

  // -----------------------------------------------------------------------
  // POST /auth/login
  // -----------------------------------------------------------------------

  it("POST /auth/login — deve autenticar com credenciais válidas e retornar token", async () => {
    await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { nomeOtica: "Ótica Login", nome: "User", email: "login@otica.com", senha: "senha123" },
    });
    const res = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: "login@otica.com", senha: "senha123" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().token).toBeDefined();
    expect(res.json().usuario.senhaHash).toBeUndefined();
  });

  it("POST /auth/login — deve retornar 401 com senha incorreta", async () => {
    await app.inject({
      method: "POST",
      url: "/auth/register",
      payload: { nomeOtica: "X", nome: "U", email: "wrong@otica.com", senha: "senha123" },
    });
    const res = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: "wrong@otica.com", senha: "senhaErrada" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("POST /auth/login — deve retornar 401 quando o e-mail não existe", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: "naoexiste@otica.com", senha: "senha123" },
    });
    expect(res.statusCode).toBe(401);
  });

  // -----------------------------------------------------------------------
  // Proteção das rotas
  // -----------------------------------------------------------------------

  it("rota protegida sem token — deve retornar 401", async () => {
    const res = await app.inject({ method: "GET", url: "/clientes" });
    expect(res.statusCode).toBe(401);
  });

  it("rota protegida com token inválido — deve retornar 401", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/clientes",
      headers: { authorization: "Bearer token-invalido" },
    });
    expect(res.statusCode).toBe(401);
  });
});
