import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase, createAuthContext, AuthContext } from "../src/test/helpers";
import { prisma } from "../src/lib/prisma";

describe("Contatos", () => {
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
  // POST /clientes/:clienteId/contatos
  // -----------------------------------------------------------------------

  it("POST — deve criar contato e retornar 201 com os dados persistidos", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/contatos`,
      headers: ctx.headers,
      payload: { tipo: "TELEFONE", valor: "11999990000", identificacao: "Principal" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.tipo).toBe("TELEFONE");
    expect(body.clienteId).toBe(clienteId);
  });

  it("POST — deve retornar 404 quando o cliente é de outro tenant", async () => {
    const outra = await createAuthContext(app);
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/contatos`,
      headers: outra.headers,
      payload: { tipo: "EMAIL", valor: "x@x.com" },
    });
    expect(res.statusCode).toBe(404);
  });

  it("POST — deve retornar 400 quando 'tipo' não está no enum permitido", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/contatos`,
      headers: ctx.headers,
      payload: { tipo: "FAX", valor: "123" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.tipo).toBeDefined();
  });

  // -----------------------------------------------------------------------
  // GET /clientes/:clienteId/contatos
  // -----------------------------------------------------------------------

  it("GET — deve listar todos os contatos do cliente", async () => {
    await prisma.contato.createMany({
      data: [
        { clienteId, tipo: "TELEFONE", valor: "11111111111" },
        { clienteId, tipo: "EMAIL", valor: "a@a.com" },
      ],
    });
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/contatos`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveLength(2);
  });

  it("GET — deve retornar 404 quando o cliente é de outro tenant", async () => {
    const outra = await createAuthContext(app);
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/contatos`,
      headers: outra.headers,
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // DELETE /clientes/:clienteId/contatos/:id
  // -----------------------------------------------------------------------

  it("DELETE — deve remover o contato e retornar 200", async () => {
    const contato = await prisma.contato.create({
      data: { clienteId, tipo: "WHATSAPP", valor: "11988880000" },
    });
    const res = await app.inject({
      method: "DELETE",
      url: `/clientes/${clienteId}/contatos/${contato.id}`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(200);
    const deleted = await prisma.contato.findUnique({ where: { id: contato.id } });
    expect(deleted).toBeNull();
  });

  it("DELETE — deve retornar 404 quando o contato não existe", async () => {
    const res = await app.inject({
      method: "DELETE",
      url: `/clientes/${clienteId}/contatos/00000000-0000-0000-0000-000000000000`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(404);
  });
});
