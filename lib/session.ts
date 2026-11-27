import { cookies } from "next/headers";
import { hostedDemoEnabled } from "./hosted-demo";
import { db } from "./db";
export async function session() {
  const readOnly = hostedDemoEnabled();
  if (!readOnly && process.env.NODE_ENV !== "development") return null;
  const cookie = readOnly ? null : await cookies();
  const userId = readOnly ? "viewer" : cookie?.get("orbit-persona")?.value ?? "manager";
  const projectId = cookie?.get("orbit-project")?.value ?? "merehaven";
  const membership = await db.membership.findFirst({where:{userId,projectId,archived:false,user:{archived:false},project:{demo:true,archived:false},role:{archived:false,...(readOnly?{key:"viewer"}:{})}},include:{project:true,user:true,role:true}});
  return membership && {project:membership.project, user:membership.user, role:membership.role.key, readOnly};
}
export type Session = NonNullable<Awaited<ReturnType<typeof session>>>;
export const managers = ["readiness_manager","administrator"];
export const editors = [...managers,"workstream_lead","contributor"];
export const coordinators = [...managers,"action_coordinator"];
export const reviewers = [...managers,"independent_verifier"];
export const visibleRestricted = (s:Session) => reviewers.includes(s.role);
