import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: "postgresql://lenzoo:lenzoo@localhost:5432/lenzoo_test?schema=public",
      NODE_ENV: "test",
      JWT_SECRET: "test-secret-for-integration-tests-32chars",
    },
    globalSetup: "./src/test/globalSetup.ts",
    fileParallelism: false,
  },
});
