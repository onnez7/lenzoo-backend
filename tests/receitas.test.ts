import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { buildApp } from "../src/app";
import { cleanDatabase } from "../src/test/helpers";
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
  let tenantId: string;
  let clienteId: string;

  beforeAll(async () => { await app.ready(); });
  afterAll(async () => { await cleanDatabase(); await app.close(); });
  beforeEach(async () => {
    await cleanDatabase();
    const tenant = await prisma.tenant.create({ data: { nome: "Ótica Seed" } });
    tenantId = tenant.id;
    const cliente = await prisma.cliente.create({
      data: { tenantId, nomeCompleto: "Paciente Seed" },
    });
    clienteId = cliente.id;
  });

  // -----------------------------------------------------------------------
  // POST /clientes/:clienteId/receitas
  // -----------------------------------------------------------------------

  it("POST — deve criar receita completa com dioptrias e retornar 201", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/receitas?tenantId=${tenantId}`,
      payload: receitaCompleta,
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.id).toBeDefined();
    expect(body.esfericoOd).toBe(-1.25);
    expect(body.cilindricoOd).toBe(-0.5);
    expect(body.adicao).toBe(2.5);
    expect(body.clienteId).toBe(clienteId);
  });

  it("POST — deve criar receita com apenas dataExame (campos ópticos opcionais)", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/receitas?tenantId=${tenantId}`,
      payload: { dataExame: "2024-06-01" },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.esfericoOd).toBeNull();
    expect(body.medico).toBeNull();
  });

  it("POST — deve retornar 400 quando 'dataExame' está ausente", async () => {
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/receitas?tenantId=${tenantId}`,
      payload: { medico: "Dr. X" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().details.fieldErrors.dataExame).toBeDefined();
  });

  it("POST — deve retornar 404 quando o clienteId não pertence ao tenant", async () => {
    const outraTenant = await prisma.tenant.create({ data: { nome: "Outra" } });
    const res = await app.inject({
      method: "POST",
      url: `/clientes/${clienteId}/receitas?tenantId=${outraTenant.id}`,
      payload: { dataExame: "2024-01-01" },
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // GET /clientes/:clienteId/receitas
  // -----------------------------------------------------------------------

  it("GET — deve listar todas as receitas do cliente ordenadas por dataExame desc", async () => {
    await prisma.receita.createMany({
      data: [
        { clienteId, dataExame: new Date("2024-01-01") },
        { clienteId, dataExame: new Date("2024-06-01") },
      ],
    });
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/receitas?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body).toHaveLength(2);
    expect(new Date(body[0].dataExame) > new Date(body[1].dataExame)).toBe(true);
  });

  it("GET — deve retornar 404 quando cliente não pertence ao tenant", async () => {
    const outraTenant = await prisma.tenant.create({ data: { nome: "Outra" } });
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/receitas?tenantId=${outraTenant.id}`,
    });
    expect(res.statusCode).toBe(404);
  });

  // -----------------------------------------------------------------------
  // GET /clientes/:clienteId/receitas/:id
  // -----------------------------------------------------------------------

  it("GET /:id — deve retornar 200 com a receita e todos os campos ópticos", async () => {
    const receita = await prisma.receita.create({
      data: { clienteId, ...receitaCompleta, dataExame: new Date(receitaCompleta.dataExame) },
    });
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/receitas/${receita.id}?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(receita.id);
    expect(res.json().esfericoOd).toBe(-1.25);
  });

  it("GET /:id — deve retornar 404 quando receita não existe para este cliente", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/clientes/${clienteId}/receitas/00000000-0000-0000-0000-000000000000?tenantId=${tenantId}`,
    });
    expect(res.statusCode).toBe(404);
  });
});
