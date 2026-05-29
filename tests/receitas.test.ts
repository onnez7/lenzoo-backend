import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase, createAuthContext, AuthContext } from "../src/test/helpers";
import { prisma } from "../src/lib/prisma";

const receitaCompleta = {
  dataExame: "2024-03-10",
  medico: "Dr. Oliveira",
  crm: "CRM/SP 12345",
  esfericoOd: -1.25,
  cilindricoOd: -0.5,
  eixoOd: 180,
  dnpOd: 32.5,
  esfericoOe: -1.0,
  cilindricoOe: -0.75,
  eixoOe: 175,
  dnpOe: 31.5,
  adicao: 2.5,
  observacoes: "Paciente usa lentes multifocais",
};

describe("Receitas", () => {
  const app = buildApp();
  let ctx: AuthContext;
  let clienteId: string;

  beforeAll(async () => { await app.ready(); });
  afterAll(async () => { await cleanDatabase(); await app.close(); });
  beforeEach(async () => {
    await cleanDatabase();
    ctx = await createAuthContext(app);
    const cliente = await prisma.cliente.create({
      data: { tenantId: ctx.tenant.id, nomeCompleto: "Paciente Seed" },
    });
    clienteId = cliente.id;
  });

  // -----------------------------------------------------------------------
  // POST /clientes/:clienteId/receitas
  // -----------------------------------------------------------------------

  it("POST — deve criar receita completa com dioptrias e retornar 201", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/receitas`,
      headers: ctx.headers,
      payload: receitaCompleta,
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.esfericoOd).toBe(-1.25);
    expect(body.adicao).toBe(2.5);
    expect(body.clienteId).toBe(clienteId);
  });

  it("POST — deve criar receita com apenas dataExame (campos ópticos opcionais)", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/receitas`,
      headers: ctx.headers,
      payload: { dataExame: "2024-06-01" },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().esfericoOd).toBeNull();
  });

  it("POST — deve retornar 400 quando 'dataExame' está ausente", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/receitas`,
      headers: ctx.headers,
      payload: { medico: "Dr. X" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.dataExame).toBeDefined();
  });

  it("POST — deve retornar 404 quando o cliente é de outro tenant", async () => {
    const outra = await createAuthContext(app);
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/receitas`,
      headers: outra.headers,
      payload: { dataExame: "2024-01-01" },
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // GET /clientes/:clienteId/receitas
  // -----------------------------------------------------------------------

  it("GET — deve listar receitas ordenadas por dataExame desc", async () => {
    await prisma.receita.createMany({
      data: [
        { clienteId, dataExame: new Date("2024-01-01") },
        { clienteId, dataExame: new Date("2024-06-01") },
      ],
    });
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/receitas`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).toHaveLength(2);
    expect(new Date(body[0].dataExame) > new Date(body[1].dataExame)).toBe(true);
  });

  // -----------------------------------------------------------------------
  // GET /clientes/:clienteId/receitas/:id
  // -----------------------------------------------------------------------

  it("GET /:id — deve retornar 200 com a receita e os campos ópticos", async () => {
    const receita = await prisma.receita.create({
      data: { clienteId, ...receitaCompleta, dataExame: new Date(receitaCompleta.dataExame) },
    });
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/receitas/${receita.id}`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().esfericoOd).toBe(-1.25);
  });

  it("GET /:id — deve retornar 404 quando a receita não existe para o cliente", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/receitas/00000000-0000-0000-0000-000000000000`,
      headers: ctx.headers,
    });
    expect(res.statusCode).toBe(404);
  });
});
