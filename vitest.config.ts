import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: "file:./test.db",
      NODE_ENV: "test",
      JWT_SECRET: "test-secret-for-integration-tests-32chars",
    },
    globalSetup: "./src/test/globalSetup.ts",
    fileParallelism: false,
  },
});
