import Link from "next/link";
import { Badge,Heading,Panel,Table } from "@/components/common";
import { Change,Field } from "@/components/forms";
import { Sheet } from "@/components/ui/primitives";
import { db } from "@/lib/db";
import { labels } from "@/lib/domain";
import { context } from "@/lib/page-data";
import { managers } from "@/lib/session";
export default async function Organisation() {
  const {s,scoped}=await context();
  const [members,teams,work,assignments]=await Promise.all([db.membership.findMany({where:scoped,include:{user:true,team:true,role:true}}),db.team.findMany({where:scoped}),db.workItem.findMany({where:scoped,orderBy:{code:"asc"}}),db.raciAssignment.findMany({where:scoped,include:{user:true,role:true}})]);
  return <><Heading title="Organisation" description="Team directory, roles and work item accountability."/><div className="stack"><div className="split"><Panel title="Project directory"><Table headers={["Person","Team","Role"]} rows={members.map(m=>[m.user.name,m.team?.name??"—",labels(m.role.key)])}/></Panel><Panel title="Teams"><Table headers={["Team","Members"]} rows={teams.map(t=>[t.name,members.filter(m=>m.teamId===t.id).length])}/></Panel></div>
  <Panel title="RACI matrix" subtitle="Accountable, responsible, consulted and informed"><Table headers={["Work item","Accountable","Responsible","Consulted","Informed","Accountability",...([...managers,"workstream_lead"].includes(s.role)?["Assign"]:[])]} rows={work.map(w=>{const roles=["accountable","responsible","consulted","informed"].map(k=>assignments.filter(a=>a.workId===w.id&&a.kind===k));
    return [<Link className="text-link" key="w" href={"/work/"+w.code}>{w.code} · {w.title}</Link>,...roles.map(rs=>rs.map(a=>a.user.name).join(", ")||"—"),roles[0].length===1?<Badge key="s" value="on_track"/>:<Badge key="s" value={roles[0].length?"multiple_accountable":"missing_accountable"}/>,...([...managers,"workstream_lead"].includes(s.role)?[<Sheet key="edit" title={"Assign RACI · "+w.code} trigger={<button className="button" aria-label={"Assign RACI for "+w.code}>Assign</button>}><Change op="raci" id={w.id} button="Add assignment"><Field name="userId" label="Project member" options={members.map(m=>[m.userId,m.user.name])}/><Field name="kind" label="Responsibility" options={["accountable","responsible","consulted","informed"].map(k=>[k,labels(k)])}/></Change></Sheet>]:[])];})}/></Panel></div></>;
}
