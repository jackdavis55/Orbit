import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./generated/client";
import { resolve } from "node:path";
import { hostedDemoEnabled } from "./hosted-demo";
const hostedDemo=hostedDemoEnabled();
const cache=globalThis as typeof globalThis & {orbitDb?:PrismaClient};
export const db=cache.orbitDb??new PrismaClient({
  adapter:new PrismaBetterSqlite3({url:hostedDemo?resolve("prisma/hosted-demo.db"):process.env.DATABASE_URL??"file:./prisma/orbit.db",readonly:hostedDemo},{timestampFormat:"unixepoch-ms"}),
});
if(process.env.NODE_ENV!=="production") cache.orbitDb=db;
