import { execSync } from "child_process";

// Mesmo banco de teste definido em vitest.config.ts (test.env.DATABASE_URL).
// Fica explícito aqui para garantir que o migrate deploy NUNCA mire o banco
// de desenvolvimento, independente de como o vitest propaga a env.
const TEST_DATABASE_URL =
  "postgresql://lenzoo:lenzoo@localhost:5432/lenzoo_test?schema=public";

/**
 * Aplica as migrations no banco de teste antes de toda a suíte.
 */
export async function setup() {
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "pipe",
  });
}
