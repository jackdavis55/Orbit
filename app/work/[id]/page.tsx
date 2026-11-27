import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { context } from "@/lib/page-data";
import { editors,managers,visibleRestricted } from "@/lib/session";
import { Badge,Heading,Panel,Table } from "@/components/common";
import { Change,Field } from "@/components/forms";
import { formatDate,progress } from "@/lib/domain";
export default async function Work({params}:{params:Promise<{id:string}>}) {
  const [{id},{s,scoped}]=await Promise.all([params,context()]);
  const item=await db.workItem.findFirst({where:{...scoped,OR:[{id},{code:id}]},include:{owner:true,stream:true,source:true,parent:true,unit:true,phase:true}});
  if(!item) notFound();
  const [peers,links,actions,evidence,milestones,audit,sources]=await Promise.all([
    db.workItem.findMany({where:scoped,orderBy:{code:"asc"}}),
    db.requirementLink.findMany({where:{...scoped,workId:item.id,revision:{documentRevision:{status:"effective"},requirement:visibleRestricted(s)?{}:{restricted:false}}},include:{revision:{include:{requirement:true}}}}),
    db.action.findMany({where:{...scoped,workId:item.id}}),db.evidenceLink.findMany({where:{...scoped,workId:item.id},include:{evidence:true}}),
    db.milestone.findMany({where:{...scoped,workId:item.id}}),
    db.auditEvent.findMany({where:{...scoped,entityId:item.id},include:{actor:true},orderBy:{createdAt:"desc"}}),db.sourceReference.findMany({where:scoped})]);
  const descendants=[item];
  for(const current of descendants) descendants.push(...peers.filter(w=>w.parentId===current.id) as typeof descendants);
  const rollup=progress(descendants);
  return <><Heading title={item.title} description={item.code+" · "+item.stream.name} parent={["Roadmap","/roadmap"]}>{!s.readOnly&&<Link className="button" href={"/actions?workId="+item.id}>Raise action</Link>}<Badge value={item.status}/></Heading>
    <div className="split"><div className="stack">
      <Panel title="Work item"><div className="pad"><p>{item.description}</p><dl><dt>Owner</dt><dd>{item.owner?.name??"Unassigned"}</dd><dt>Unit / phase</dt><dd>{item.unit?.name??"All units"} · {item.phase?.name??"Unspecified"}</dd><dt>Acceptance criteria</dt><dd>{item.criteria}</dd><dt>Baseline</dt><dd>{formatDate(item.baselineStart)} – {formatDate(item.baselineFinish)}</dd><dt>Forecast</dt><dd>{formatDate(item.forecastStart)} – {formatDate(item.forecastFinish)}</dd><dt>Actual</dt><dd>{formatDate(item.actualStart)} – {formatDate(item.actualFinish)}</dd><dt>Weighted leaf progress</dt><dd>{rollup.value===null?"Unknown":rollup.value+"%"} · {rollup.unknown} unknown</dd><dt>Blockers</dt><dd>{item.blockers||"None recorded"}</dd><dt>Source</dt><dd>{item.source?.title??"Unmapped"} {item.source?.edition}</dd></dl></div></Panel>
      <Panel title="Traceability"><Table headers={["Type","Record","Status"]} rows={[...links.map(l=>["Requirement",<Link className="text-link" key={l.id} href={"/requirements/"+l.revision.requirement.code}>{l.revision.requirement.code} · {l.revision.title}</Link>,l.revision.requirement.fulfilment]),...actions.map(a=>["Action",<Link className="text-link" key={a.id} href={"/actions/"+a.code}>{a.code} · {a.title}</Link>,<Badge key="s" value={a.status}/>]),...evidence.map(e=>["Evidence",<Link className="text-link" key={e.id} href={"/evidence#"+e.evidence.code}>{e.evidence.title}</Link>,<Badge key="s" value={e.evidence.status}/>]),...milestones.map(m=>["Milestone",m.title,<Badge key={m.id} value={m.status}/>]) ]}/></Panel>
      <Panel title="Audit history"><Table headers={["Date","Actor","Reason"]} rows={audit.map(a=>[formatDate(a.createdAt.toISOString()),a.actor.name,a.reason])}/></Panel>
    </div>{editors.includes(s.role)&&<div className="stack">
      <Panel title="Edit forecast"><Change op="forecast" id={item.id} version={item.version}><Field name="start" label="Forecast start" value={item.forecastStart} type="date"/><Field name="finish" label="Forecast finish" value={item.forecastFinish} type="date"/><Field name="progress" label="Progress percentage" value={item.progress} type="number" optional/><Field name="parentId" label="Parent item" value={item.parentId} optional options={peers.filter(w=>w.streamId===item.streamId&&w.id!==item.id).map(w=>[w.id,w.code+" "+w.title])}/></Change></Panel>
      <Panel title="Add predecessor"><Change op="dependency" id={item.id} button="Add dependency"><Field name="predecessorId" label="Predecessor" options={peers.filter(w=>w.id!==item.id).map(w=>[w.id,w.code+" "+w.title])}/></Change></Panel>
      <Panel title="Source mapping"><Change op="sourceMap" id={item.id} version={item.version}><Field name="sourceId" label="Source reference" value={item.sourceId} optional options={sources.map(x=>[x.id,x.code+" · "+x.title+" · "+x.section])}/></Change></Panel>
      {managers.includes(s.role)&&<Panel title="Archive work item"><Change op="archiveWork" id={item.id} version={item.version} button="Archive item"/></Panel>}
    </div>}</div></>;
}
