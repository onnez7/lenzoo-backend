import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase } from "../src/test/helpers";
import { prisma } from "../src/lib/prisma";

describe("Contatos", () => {
  const app = buildApp();
  let tenantId: string;
  let clienteId: string;

  beforeAll(async () => { await app.ready(); });
  afterAll(async () => { await cleanDatabase(); await app.close(); });
  beforeEach(async () => {
    await cleanDatabase();
    const tenant = await prisma.tenant.create({ data: { nome: "Ótica Seed" } });
    tenantId = tenant.id;
    const cliente = await prisma.cliente.create({
      data: { tenantId, nomeCompleto: "Cliente Seed" },
    });
    clienteId = cliente.id;
  });

  // -----------------------------------------------------------------------
  // POST /clientes/:clienteId/contatos
  // -----------------------------------------------------------------------

  it("POST — deve criar contato e retornar 201 com os dados persistidos", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/contatos?tenantId=${tenantId}`,
      payload: { tipo: "TELEFONE", valor: "11999990000", identificacao: "Principal" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.id).toBeDefined();
    expect(body.tipo).toBe("TELEFONE");
    expect(body.valor).toBe("11999990000");
    expect(body.clienteId).toBe(clienteId);
  });

  it("POST — deve retornar 404 quando o clienteId não pertence ao tenant", async () => {
    const outraTenant = await prisma.tenant.create({ data: { nome: "Outra" } });
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/contatos?tenantId=${outraTenant.id}`,
      payload: { tipo: "EMAIL", valor: "x@x.com" },
    });
    expect(res.statusCode).toBe(404);
  });

  it("POST — deve retornar 400 quando 'tipo' não está no enum permitido", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/contatos?tenantId=${tenantId}`,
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
      url: `/clientes/${clienteId}/contatos?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveLength(2);
  });

  it("GET — deve retornar lista vazia quando cliente não tem contatos", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/contatos?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveLength(0);
  });

  it("GET — deve retornar 404 quando cliente não pertence ao tenant", async () => {
    const outraTenant = await prisma.tenant.create({ data: { nome: "Outra" } });
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/contatos?tenantId=${outraTenant.id}`,
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // DELETE /clientes/:clienteId/contatos/:id
  // -----------------------------------------------------------------------

  it("DELETE — deve remover o contato e retornar 200 com os dados do contato excluído", async () => {
    const contato = await prisma.contato.create({
      data: { clienteId, tipo: "WHATSAPP", valor: "11988880000" },
    });
    const res = await app.inject({
      method: "DELETE",
      url: `/clientes/${clienteId}/contatos/${contato.id}?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(contato.id);
    const deleted = await prisma.contato.findUnique({ where: { id: contato.id } });
    expect(deleted).toBeNull();
  });

  it("DELETE — deve retornar 404 quando o contato não existe", async () => {
    const res = await app.inject({
      method: "DELETE",
      url: `/clientes/${clienteId}/contatos/00000000-0000-0000-0000-000000000000?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(404);
  });
});
