# Lenzoo+ — Backlog de Tarefas

**Legenda:** ✅ Concluído · 🔄 Em andamento · ⬜ Pendente

---

## Fase 0 — Fundação do Projeto

| Status | Tarefa |
|--------|--------|
| ✅ | Instalar e configurar Fastify + TypeScript + Prisma + Zod |
| ✅ | Configurar `tsconfig.json` |
| ✅ | Instalar adapter `@prisma/adapter-libsql` para compatibilidade com Prisma 7 |
| ✅ | Criar instância global do Prisma em `src/lib/prisma.ts` |
| ✅ | Modelar schema inicial: `Tenant`, `Cliente`, `Contato`, `Receita` |
| ✅ | Executar migration inicial (`20260529_init`) — **fazer commit antes de prosseguir** |

---

## Fase 1 — Arquitetura CSMR ✅

### 1.1 Domínio `Tenant`

| Status | Tarefa |
|--------|--------|
| ✅ | Criar `src/schemas/tenant.schema.ts` com schema Zod em Strict Mode |
| ✅ | Criar interface `ITenantRepository` em `src/repositories/tenant.repository.ts` |
| ✅ | Implementar `TenantRepository` (único local com chamadas ao PrismaClient) |
| ✅ | Criar `TenantService` em `src/services/tenant.service.ts` (recebe repo pelo constructor) |
| ✅ | Criar `makeTenantService` factory em `src/factories/tenant.factory.ts` |
| ✅ | Refatorar `src/routes/tenants.ts` — handler apenas extrai body, chama Zod, repassa ao Service |

### 1.2 Domínio `Cliente`

| Status | Tarefa |
|--------|--------|
| ✅ | Criar `src/schemas/cliente.schema.ts` com schema Zod em Strict Mode |
| ✅ | Criar interface `IClienteRepository` em `src/repositories/cliente.repository.ts` |
| ✅ | Implementar `ClienteRepository` (único local com chamadas ao PrismaClient) |
| ✅ | Criar `ClienteService` em `src/services/cliente.service.ts` (recebe repo pelo constructor) |
| ✅ | Criar `makeClienteService` factory em `src/factories/cliente.factory.ts` |
| ✅ | Refatorar `src/routes/clientes.ts` — handler apenas extrai body, chama Zod, repassa ao Service |

---

## Fase 2 — Testes de Integração ✅

| Status | Tarefa |
|--------|--------|
| ✅ | Instalar e configurar Vitest + banco de dados de teste isolado (`test.db`) |
| ✅ | Extrair `buildApp()` para `src/app.ts` (permite inject sem servidor real) |
| ✅ | Criar `src/test/globalSetup.ts` (migration automática do `test.db`) |
| ✅ | Criar `src/test/helpers.ts` com `cleanDatabase()` |
| ✅ | Escrever testes de integração para `POST /tenants` (4 cenários) |
| ✅ | Escrever testes de integração para `POST /clientes` (6 cenários) |
| ✅ | Garantir teardown: `beforeEach` limpa o banco, `afterAll` fecha o app |

---

## Fase 3 — CRUD Completo dos Domínios Core ✅

### 3.1 Tenant

| Status | Tarefa |
|--------|--------|
| ✅ | `GET /tenants/:id` — buscar ótica por ID |
| ✅ | `PATCH /tenants/:id` — atualizar dados da ótica |

### 3.2 Cliente

| Status | Tarefa |
|--------|--------|
| ✅ | `GET /clientes?tenantId=` — listar clientes ativos da ótica (paginação + meta) |
| ✅ | `GET /clientes/:id?tenantId=` — buscar cliente por ID com isolamento de tenant |
| ✅ | `PATCH /clientes/:id?tenantId=` — atualizar dados do cliente |
| ✅ | `DELETE /clientes/:id?tenantId=` — soft delete (`ativo: false`), nunca `.delete()` físico |

### 3.3 Contato

| Status | Tarefa |
|--------|--------|
| ✅ | `POST /clientes/:clienteId/contatos?tenantId=` — adicionar contato (TELEFONE/EMAIL/WHATSAPP) |
| ✅ | `GET /clientes/:clienteId/contatos?tenantId=` — listar contatos do cliente |
| ✅ | `DELETE /clientes/:clienteId/contatos/:id?tenantId=` — remover contato |

### 3.4 Receita Oftalmológica

| Status | Tarefa |
|--------|--------|
| ✅ | `POST /clientes/:clienteId/receitas?tenantId=` — registrar receita (dioptrias como `Float`, graus negativos e positivos) |
| ✅ | `GET /clientes/:clienteId/receitas?tenantId=` — listar receitas (ordenado por dataExame desc) |
| ✅ | `GET /clientes/:clienteId/receitas/:id?tenantId=` — detalhar receita |

---

## Fase 4 — Segurança e Multi-Tenancy ✅

| Status | Tarefa |
|--------|--------|
| ✅ | Modelo `Usuario` (email único, senhaHash, role, tenantId) + migration |
| ✅ | Autenticação JWT com `@fastify/jwt` — `POST /auth/register` (onboarding: ótica + admin) e `POST /auth/login` |
| ✅ | Senhas com hash via `bcryptjs`; resposta nunca expõe `senhaHash` |
| ✅ | Middleware `authenticate` (onRequest) que valida o JWT e injeta `tenantId` no request |
| ✅ | Escopo de rotas: públicas (`/auth/*`) vs protegidas (exigem token) |
| ✅ | `tenantId` agora vem do token (removido dos query params/schemas) |
| ✅ | Todas as queries `find/update/delete` isoladas por `tenantId`; tenant cruzado retorna 403/404 |
| ✅ | Validação de variáveis de ambiente na inicialização com Zod (`src/lib/env.ts`) |
| ✅ | Handler global de erros (`ZodError → 400`, demais → 500) substituindo os `try/catch` das rotas |

> **Mudança de contrato:** o antigo `POST /tenants` (criação avulsa de ótica) foi substituído por `POST /auth/register`, que cria a ótica e o primeiro usuário ADMIN atomicamente e já devolve o token. As rotas `GET/PATCH /tenants/:id` agora exigem que o `:id` seja o do próprio token (senão 403).

---

## Fase 5 — Infraestrutura e Deploy ✅

| Status | Tarefa |
|--------|--------|
| ✅ | Migrar datasource de SQLite/libsql para PostgreSQL (provider `postgresql` + adapter `@prisma/adapter-pg`) |
| ✅ | Recriar migrations em Postgres (init com as 5 tabelas) |
| ✅ | Banco de testes isolado `lenzoo_test` (criado via `docker/init-test-db.sql`) |
| ✅ | `Dockerfile` multi-stage (build → runtime) com `migrate deploy` no start |
| ✅ | `docker-compose.yml` (serviço `db` Postgres 16 + serviço `app`) + `.dockerignore` |
| ✅ | Variáveis de ambiente parametrizadas; `.env.example` com exemplos local e Supabase |
| ✅ | Pipeline CI (GitHub Actions): `npm ci` → `prisma generate` → `tsc` → `migrate deploy` → `npm test` (com serviço Postgres) |

> **Produção (Supabase):** basta apontar `DATABASE_URL` para a connection string do projeto Supabase e rodar `npm run db:deploy`. O `Dockerfile` aplica as migrations automaticamente no start.
>
> **⚠️ Verificação pendente em runtime:** esta máquina não tem Docker/Postgres, então a suíte (40 testes) foi validada apenas por `tsc` + `prisma validate` localmente. O teste real roda no **CI** (serviço Postgres) ou localmente via `npm run db:up && npm test`.

---

## Log de Migrations

| Data | Nome | Descrição |
|------|------|-----------|
| 2026-05-29 | ~~`20260529211333_init`~~ | _(SQLite — removida na Fase 5)_ |
| 2026-05-29 | ~~`20260529202305_add_usuario`~~ | _(SQLite — removida na Fase 5)_ |
| 2026-05-29 | `20260529211525_init` | **Postgres** — todas as tabelas (Tenant, Usuario, Cliente, Contato, Receita) em uma migration única |

> As migrations SQLite foram descartadas e recriadas em PostgreSQL ao migrar o provider na Fase 5 (não havia dados/ambiente de produção, então o reset foi seguro).
