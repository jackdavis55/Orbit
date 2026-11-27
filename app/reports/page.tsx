import Link from "next/link";
import { Badge,Empty,Heading,Panel,Table } from "@/components/common";
import { Change,Field } from "@/components/forms";
import { HistoryChart } from "@/components/history-chart";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/domain";
import { context } from "@/lib/page-data";
import { requirements } from "@/lib/read";
import { managers } from "@/lib/session";
export default async function Reports() {
  const {s,scoped}=await context();
  const [req,work,snapshots,audit]=await Promise.all([requirements(s,{}),db.workItem.findMany({where:scoped}),db.snapshot.findMany({where:scoped,orderBy:{date:"asc"}}),managers.includes(s.role)?db.auditEvent.findMany({where:scoped,include:{actor:true},orderBy:{createdAt:"desc"},take:50}):[]]);
  const mapped=new Set(req.flatMap(r=>r.inverseRequirementLink_revision.flatMap(l=>l.workId?[l.workId]:[])));
  const points=snapshots.map(x=>{const m=x.metrics as {progress:number|null;overdue:number|null;accepted:number;evidence:number;unknown:number};return {date:x.date,...m};});
  return <><Heading title="Reporting centre" description="Export controlled registers, inspect traceability and capture dated snapshots."><Link className="button" href="/api/export?type=traceability">Export traceability</Link><Link className="button" href="/api/export?type=roadmap">Export roadmap</Link><Link className="button" href="/api/export?type=actions">Export actions</Link></Heading>
  <div className="stack"><div className="split"><Panel title="Dated reporting snapshots">{points.length?<><HistoryChart points={points}/><Table headers={["Reporting date","Schedule progress","Unknown leaves","Overdue actions","Accepted evidence"]} rows={points.map(p=>[formatDate(p.date),p.progress===null?"Unknown":p.progress+"%",p.unknown,p.overdue,p.accepted+" / "+p.evidence])}/></>:<Empty>Capture a dated snapshot to begin recording reporting history.</Empty>}</Panel>{managers.includes(s.role)&&<Panel title="Capture reporting snapshot"><Change op="snapshot" button="Capture snapshot"><Field name="date" label="Reporting date" type="date" value={s.project.reportingDate}/></Change></Panel>}</div>
    <Panel title="Requirements traceability matrix" subtitle={work.filter(w=>!mapped.has(w.id)).length+" work items without a visible requirement mapping"}><Table headers={["Requirement","Owner","Target","Fulfilment","Work item","Evidence","Gate","Exceptions"]} rows={req.map(r=>{const links=r.inverseRequirementLink_revision;return [<Link className="text-link" key="r" href={"/requirements/"+r.requirement.code}>{r.requirement.code} · Rev {r.documentRevision.number}</Link>,r.requirement.owner?.name??"Unassigned",formatDate(r.requirement.targetDate),<Badge key="s" value={r.requirement.fulfilment}/>,links.filter(l=>l.work).map(l=><Link className="text-link block" key={l.id} href={"/work/"+l.work!.code}>{l.work!.code}</Link>),links.filter(l=>l.evidence).map(l=><Link className="text-link block" key={l.id} href={"/evidence#"+l.evidence!.code}>{l.evidence!.code}</Link>),links.filter(l=>l.gate).map(l=><Link className="text-link block" key={l.id} href={"/assessments#"+l.gate!.code}>{l.gate!.code}</Link>),[!links.length?"Unmapped":"",!r.requirement.ownerId?"Missing owner":"",links.some(l=>l.evidence&&l.evidence.status!=="accepted")?"Unaccepted evidence":"",r.requirement.targetDate<s.project.reportingDate&&!["accepted","not_applicable"].includes(r.requirement.fulfilment)?"Overdue":""].filter(Boolean).join(" · ")||"—"];})}/></Panel>
    {managers.includes(s.role)&&<Panel title="Recent audit events"><Table headers={["When","Actor","Entity","Reason"]} rows={audit.map(a=>[a.createdAt.toISOString(),a.actor.name,a.entity,a.reason])}/></Panel>}</div></>;
}
