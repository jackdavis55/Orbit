import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir:"./tests/e2e",
  workers:1,
  use:{baseURL:"http://127.0.0.1:4313"},
  webServer:{command:"node --import tsx tests/e2e/setup.ts",url:"http://127.0.0.1:4313/dashboard",timeout:120000,reuseExistingServer:false},
});
