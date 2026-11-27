import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./generated/client";
const cache=globalThis as typeof globalThis & {orbitDb?:PrismaClient};
export const db=cache.orbitDb??new PrismaClient({
  adapter:new PrismaBetterSqlite3({url:process.env.DATABASE_URL??"file:./prisma/orbit.db"},{timestampFormat:"unixepoch-ms"}),
});
if(process.env.NODE_ENV!=="production") cache.orbitDb=db;
