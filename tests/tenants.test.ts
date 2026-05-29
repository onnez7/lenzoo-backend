import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase, createAuthContext, AuthContext } from "../src/test/helpers";

describe("Tenants", () => {
  const app = buildApp();
  let ctx: AuthContext;

  beforeAll(async () => { await app.ready(); });
  afterAll(async () => { await cleanDatabase(); await app.close(); });
  beforeEach(async () => {
    await cleanDatabase();
    ctx = await createAuthContext(app);
  });

  // -----------------------------------------------------------------------
  // GET /tenants/:id
  // -----------------------------------------------------------------------

  it("GET /tenants/:id — deve retornar 200 com a própria ótica do token", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/tenants/${ctx.tenant.id}`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(ctx.tenant.id);
  });

  it("GET /tenants/:id — deve retornar 403 ao tentar acessar outra ótica", async () => {
    const outra = await createAuthContext(app);
    const res = await app.inject({
      method: "GET",
      url: `/tenants/${outra.tenant.id}`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(403);
  });

  it("GET /tenants/:id — deve retornar 401 sem token", async () => {
    const res = await app.inject({ method: "GET", url: `/tenants/${ctx.tenant.id}` });
    expect(res.statusCode).toBe(401);
  });

  // -----------------------------------------------------------------------
  // PATCH /tenants/:id
  // -----------------------------------------------------------------------

  it("PATCH /tenants/:id — deve atualizar o nome da própria ótica e retornar 200", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/tenants/${ctx.tenant.id}`,
      headers: ctx.headers,
      payload: { nome: "Nome Novo" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().nome).toBe("Nome Novo");
  });

  it("PATCH /tenants/:id — deve retornar 403 ao tentar atualizar outra ótica", async () => {
    const outra = await createAuthContext(app);
    const res = await app.inject({
      method: "PATCH",
      url: `/tenants/${outra.tenant.id}`,
      headers: ctx.headers,
      payload: { nome: "X" },
    });
    expect(res.statusCode).toBe(403);
  });

  it("PATCH /tenants/:id — deve retornar 400 quando payload tem campo desconhecido (strict)", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/tenants/${ctx.tenant.id}`,
      headers: ctx.headers,
      payload: { nome: "X", campoEsquecido: "y" },
    });
    expect(res.statusCode).toBe(400);
  });
});
