import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase } from "../src/test/helpers";
import { prisma } from "../src/lib/prisma";

describe("Clientes", () => {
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
  // POST /clientes
  // -----------------------------------------------------------------------

  it("POST /clientes — deve criar com campos obrigatórios e retornar 201 com padrões do banco", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      payload: { tenantId, nomeCompleto: "João da Silva" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.nomeCompleto).toBe("João da Silva");
    expect(body.ativo).toBe(true);
    expect(body.tipoPessoa).toBe("PF");
  });

  it("POST /clientes — deve criar com todos os campos opcionais preenchidos", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      payload: { tenantId, nomeCompleto: "Maria", cpfCnpj: "123.456.789-00", tipoPessoa: "PF" },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().cpfCnpj).toBe("123.456.789-00");
  });

  it("POST /clientes — deve retornar 400 quando tenantId não é UUID válido", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      payload: { tenantId: "nao-e-uuid", nomeCompleto: "X" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.tenantId).toBeDefined();
  });

  it("POST /clientes — deve retornar 400 com todos os erros quando múltiplos campos são inválidos", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      payload: { tenantId: "invalido" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.tenantId).toBeDefined();
    expect(res.json().details.fieldErrors.nomeCompleto).toBeDefined();
  });

  it("POST /clientes — deve retornar 400 quando tipoPessoa é valor fora do enum", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/clientes",
      payload: { tenantId, nomeCompleto: "Test", tipoPessoa: "ME" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.tipoPessoa).toBeDefined();
  });

  // -----------------------------------------------------------------------
  // GET /clientes
  // -----------------------------------------------------------------------

  it("GET /clientes — deve listar somente clientes ativos com meta de paginação", async () => {
    await prisma.cliente.create({ data: { tenantId, nomeCompleto: "Ativo 2" } });
    await prisma.cliente.create({ data: { tenantId, nomeCompleto: "Inativo", ativo: false } });

    const res = await app.inject({
      method: "GET",
      url: `/clientes?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.data).toHaveLength(2); // seed + "Ativo 2"
    expect(body.meta.total).toBe(2);
    expect(body.meta.page).toBe(1);
    expect(body.meta.totalPages).toBe(1);
  });

  it("GET /clientes — deve retornar lista vazia quando tenant não tem clientes ativos", async () => {
    await cleanDatabase();
    const t = await prisma.tenant.create({ data: { nome: "Vazio" } });
    const res = await app.inject({ method: "GET", url: `/clientes?tenantId=${t.id}` });
    expect(res.statusCode).toBe(200);
    expect(res.json().data).toHaveLength(0);
    expect(res.json().meta.total).toBe(0);
  });

  it("GET /clientes — deve retornar 400 quando tenantId está ausente", async () => {
    const res = await app.inject({ method: "GET", url: "/clientes" });
    expect(res.statusCode).toBe(400);
  });

  // -----------------------------------------------------------------------
  // GET /clientes/:id
  // -----------------------------------------------------------------------

  it("GET /clientes/:id — deve retornar 200 com dados do cliente do tenant correto", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(clienteId);
  });

  it("GET /clientes/:id — deve retornar 404 quando cliente não pertence ao tenant", async () => {
    const outraTenant = await prisma.tenant.create({ data: { nome: "Outra" } });
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}?tenantId=${outraTenant.id}`,
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // PATCH /clientes/:id
  // -----------------------------------------------------------------------

  it("PATCH /clientes/:id — deve atualizar nomeCompleto e retornar 200", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/clientes/${clienteId}?tenantId=${tenantId}`,
      payload: { nomeCompleto: "Nome Atualizado", observacoes: "Obs." },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().nomeCompleto).toBe("Nome Atualizado");
    expect(res.json().observacoes).toBe("Obs.");
  });

  it("PATCH /clientes/:id — deve retornar 404 quando cliente não pertence ao tenant", async () => {
    const outraTenant = await prisma.tenant.create({ data: { nome: "Outra" } });
    const res = await app.inject({
      method: "PATCH",
      url: `/clientes/${clienteId}?tenantId=${outraTenant.id}`,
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
      url: `/clientes/${clienteId}?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().ativo).toBe(false);
    expect(res.json().id).toBe(clienteId);
  });

  it("DELETE /clientes/:id — deve retornar 404 quando cliente não pertence ao tenant", async () => {
    const outraTenant = await prisma.tenant.create({ data: { nome: "Outra" } });
    const res = await app.inject({
      method: "DELETE",
      url: `/clientes/${clienteId}?tenantId=${outraTenant.id}`,
    });
    expect(res.statusCode).toBe(404);
  });
});
