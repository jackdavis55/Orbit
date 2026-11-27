import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), false);
if (process.env.ORBIT_HOSTED_DEMO === "1") {
  const directory = mkdtempSync(join(tmpdir(), "orbit-hosted-demo-"));
  const database = join(directory, "demo.db");
  try {
    execFileSync(process.execPath, [process.env.npm_execpath, "run", "db:setup"], {
      env: { ...process.env, ORBIT_HOSTED_DEMO: "0", DATABASE_URL: "file:" + database },
      stdio: "inherit",
    });
    copyFileSync(database, "prisma/hosted-demo.db");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}
