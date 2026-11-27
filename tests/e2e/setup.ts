import { mkdtempSync, readFileSync,readdirSync,rmSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync,spawn } from "node:child_process";
const folder=mkdtempSync(join(tmpdir(),"orbit-e2e-"));
const env={...process.env,DATABASE_URL:"file:"+join(folder,"orbit.db"),ORBIT_TEST_MODE:"1"};
async function main(){
  const sqlite=new DatabaseSync(join(folder,"orbit.db"));
  for(const entry of readdirSync("prisma/migrations",{withFileTypes:true}).filter(entry=>entry.isDirectory()).sort((a,b)=>a.name.localeCompare(b.name))) {
    sqlite.exec(readFileSync(join("prisma/migrations",entry.name,"migration.sql"),"utf8"));
  }
  sqlite.close();
  execFileSync(process.execPath,["--import","tsx","prisma/seed.ts"],{env,stdio:"inherit"});
  process.env.DATABASE_URL=env.DATABASE_URL;
  const {db:testDb}=await import("../../lib/db");
  try {
    await testDb.project.create({data:{id:"isolated",code:"ISOLATED",name:"Isolated test project",timezone:"Europe/London",reportingDate:"2026-11-27"}});
    const stream=await testDb.workstream.create({data:{projectId:"isolated",id:"isolated-stream",code:"WS-01",name:"Isolated stream",sequence:1}});
    await testDb.workItem.create({data:{id:"isolated-work",projectId:"isolated",streamId:stream.id,code:"ISOLATED-WORK",title:"Restricted project work item",description:"Test fixture",criteria:"Test fixture",kind:"activity",sequence:1,baselineStart:"2026-10-01",baselineFinish:"2026-11-01",forecastStart:"2026-10-01",forecastFinish:"2026-11-01",status:"planned",blockers:""}});
  } finally {await testDb.$disconnect();}
  const child=spawn(process.execPath,["node_modules/next/dist/bin/next","dev","--hostname","127.0.0.1","--port","4313"],{env,stdio:"inherit"});
  for(const signal of ["SIGINT","SIGTERM"] as const) process.on(signal,()=>child.kill(signal));
  child.on("exit",code=>{process.exitCode=code??0;});
}
process.on("exit",()=>rmSync(folder,{recursive:true,force:true}));
void main().catch(error=>{console.error(error);process.exitCode=1;});
