import { notFound } from "next/navigation";
import { session } from "./session";
import type { Filters } from "./read";
export type PageProps={searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function filterParams(searchParams:PageProps["searchParams"]):Promise<Filters>{
  return Object.fromEntries(Object.entries(await searchParams).map(([k,v])=>[k,typeof v==="string"?v.slice(0,300):undefined]));
}
export async function context() {
  const s=await session();
  if(!s) notFound();
  return {s,scoped:{projectId:s.project.id,archived:false}};
}
