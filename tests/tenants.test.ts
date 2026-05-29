import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase } from "../src/test/helpers";
import { prisma } from "../src/lib/prisma";

describe("Tenants", () => {
  const app = buildApp();

  beforeAll(async () => { await app.ready(); });
  afterAll(async () => { await cleanDatabase(); await app.close(); });
  beforeEach(async () => { await cleanDatabase(); });

  // -----------------------------------------------------------------------
  // POST /tenants
  // -----------------------------------------------------------------------

  it("POST /tenants — deve criar e retornar 201 com id, nome e createdAt", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/tenants",
      payload: { nome: "Ótica Visão Clara" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.id).toBeDefined();
    expect(body.nome).toBe("Ótica Visão Clara");
    expect(body.createdAt).toBeDefined();
  });

  it("POST /tenants — deve retornar 400 quando 'nome' está ausente", async () => {
    const res = await app.inject({ method: "POST", url: "/tenants", payload: {} });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.nome).toBeDefined();
  });

  it("POST /tenants — deve retornar 400 quando 'nome' é string vazia", async () => {
    const res = await app.inject({ method: "POST", url: "/tenants", payload: { nome: "" } });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.nome).toBeDefined();
  });

  it("POST /tenants — deve retornar 400 com formError quando payload tem campo desconhecido (strict)", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/tenants",
      payload: { nome: "X", campoExtra: "valor" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.formErrors).toContain('Unrecognized key: "campoExtra"');
  });

  // -----------------------------------------------------------------------
  // GET /tenants/:id
  // -----------------------------------------------------------------------

  it("GET /tenants/:id — deve retornar 200 com dados do tenant existente", async () => {
    const tenant = await prisma.tenant.create({ data: { nome: "Ótica Seed" } });
    const res = await app.inject({ method: "GET", url: `/tenants/${tenant.id}` });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(tenant.id);
    expect(res.json().nome).toBe("Ótica Seed");
  });

  it("GET /tenants/:id — deve retornar 404 quando tenant não existe", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/tenants/00000000-0000-0000-0000-000000000000",
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // PATCH /tenants/:id
  // -----------------------------------------------------------------------

  it("PATCH /tenants/:id — deve atualizar o nome e retornar 200 com dados atualizados", async () => {
    const tenant = await prisma.tenant.create({ data: { nome: "Nome Antigo" } });
    const res = await app.inject({
      method: "PATCH",
      url: `/tenants/${tenant.id}`,
      payload: { nome: "Nome Novo" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().nome).toBe("Nome Novo");
  });

  it("PATCH /tenants/:id — deve retornar 404 quando tenant não existe", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: "/tenants/00000000-0000-0000-0000-000000000000",
      payload: { nome: "X" },
    });
    expect(res.statusCode).toBe(404);
  });

  it("PATCH /tenants/:id — deve retornar 400 quando payload tem campo desconhecido (strict)", async () => {
    const tenant = await prisma.tenant.create({ data: { nome: "Ótica" } });
    const res = await app.inject({
      method: "PATCH",
      url: `/tenants/${tenant.id}`,
      payload: { nome: "X", campoEsquecido: "y" },
    });
    expect(res.statusCode).toBe(400);
  });
});
