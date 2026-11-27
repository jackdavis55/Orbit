import "dotenv/config";
import { existsSync, mkdirSync } from "node:fs";
import { dirname,resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const url=process.env.DATABASE_URL??"file:./prisma/orbit.db";
if(!url.startsWith("file:")) throw new Error("Local setup expects a file: SQLite database URL.");
const file=resolve(decodeURIComponent(url.slice(5).split("?")[0]));
if(!existsSync(file)){
  mkdirSync(dirname(file),{recursive:true});
  const sqlite=new DatabaseSync(file);
  try {sqlite.exec("PRAGMA user_version=0");} finally {sqlite.close();}
}
