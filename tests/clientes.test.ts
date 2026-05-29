import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase, createAuthContext, AuthContext } from "../src/test/helpers";
import { prisma } from "../src/lib/prisma";

describe("Clientes", () => {
  const app = buildApp();
  let ctx: AuthContext;
  let clienteId: string;

  beforeAll(async () => { await app.ready(); });
  afterAll(async () => { await cleanDatabase(); await app.close(); });
  beforeEach(async () => {
    await cleanDatabase();
    ctx = await createAuthContext(app);
    const cliente = await prisma.cliente.create({
      data: { tenantId: ctx.tenant.id, nomeCompleto: "Cliente Seed" },
    });
    clienteId = cliente.id;
  });

  // -----------------------------------------------------------------------
  // POST /clientes
  // -----------------------------------------------------------------------

  it("POST /clientes — deve criar com tenantId do token e retornar 201 com padrões do banco", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      headers: ctx.headers,
      payload: { nomeCompleto: "João da Silva" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.nomeCompleto).toBe("João da Silva");
    expect(body.tenantId).toBe(ctx.tenant.id);
    expect(body.ativo).toBe(true);
    expect(body.tipoPessoa).toBe("PF");
  });

  it("POST /clientes — deve retornar 400 quando nomeCompleto está ausente", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      headers: ctx.headers,
      payload: {},
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.nomeCompleto).toBeDefined();
  });

  it("POST /clientes — deve retornar 400 quando tenta forjar tenantId no body (strict)", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      headers: ctx.headers,
      payload: { nomeCompleto: "X", tenantId: "qualquer" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("POST /clientes — deve retornar 400 quando tipoPessoa está fora do enum", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      headers: ctx.headers,
      payload: { nomeCompleto: "Test", tipoPessoa: "ME" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.tipoPessoa).toBeDefined();
  });

  // -----------------------------------------------------------------------
  // GET /clientes
  // -----------------------------------------------------------------------

  it("GET /clientes — deve listar somente clientes ativos do tenant com meta de paginação", async () => {
    await prisma.cliente.create({ data: { tenantId: ctx.tenant.id, nomeCompleto: "Ativo 2" } });
    await prisma.cliente.create({ data: { tenantId: ctx.tenant.id, nomeCompleto: "Inativo", ativo: false } });

    const res = await app.inject({ method: "GET", url: "/clientes", headers: ctx.headers });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.data).toHaveLength(2); // seed + "Ativo 2"
    expect(body.meta.total).toBe(2);
    expect(body.meta.page).toBe(1);
  });

  it("GET /clientes — não deve enxergar clientes de outro tenant (isolamento)", async () => {
    const outra = await createAuthContext(app);
    await prisma.cliente.create({ data: { tenantId: outra.tenant.id, nomeCompleto: "De outra ótica" } });

    const res = await app.inject({ method: "GET", url: "/clientes", headers: ctx.headers });
    expect(res.json().data).toHaveLength(1); // só o seed do próprio tenant
  });

  // -----------------------------------------------------------------------
  // GET /clientes/:id
  // -----------------------------------------------------------------------

  it("GET /clientes/:id — deve retornar 200 com o cliente do próprio tenant", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(clienteId);
  });

  it("GET /clientes/:id — deve retornar 404 quando o cliente é de outro tenant", async () => {
    const outra = await createAuthContext(app);
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}`,
      headers: outra.headers,
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // PATCH /clientes/:id
  // -----------------------------------------------------------------------

  it("PATCH /clientes/:id — deve atualizar nomeCompleto e retornar 200", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/clientes/${clienteId}`,
      headers: ctx.headers,
      payload: { nomeCompleto: "Atualizado", observacoes: "Obs." },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().nomeCompleto).toBe("Atualizado");
  });

  it("PATCH /clientes/:id — deve retornar 404 ao atualizar cliente de outro tenant", async () => {
    const outra = await createAuthContext(app);
    const res = await app.inject({
      method: "PATCH",
      url: `/clientes/${clienteId}`,
      headers: outra.headers,
      payload: { nomeCompleto: "X" },
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // DELETE /clientes/:id  (soft delete)
  // -----------------------------------------------------------------------

  it("DELETE /clientes/:id — deve fazer soft delete (ativo: false) e retornar 200", async () => {
    const res = await app.inject({
      method: "DELETE",
      url: `/clientes/${clienteId}`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().ativo).toBe(false);
  });

  it("DELETE /clientes/:id — deve retornar 404 ao deletar cliente de outro tenant", async () => {
    const outra = await createAuthContext(app);
    const res = await app.inject({
      method: "DELETE",
      url: `/clientes/${clienteId}`,
      headers: outra.headers,
    });
    expect(res.statusCode).toBe(404);
  });
});
