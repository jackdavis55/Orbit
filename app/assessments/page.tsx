import Link from "next/link";
import { Badge,Heading,Panel,Table } from "@/components/common";
import { Change,Field } from "@/components/forms";
import { Sheet } from "@/components/ui/primitives";
import { db } from "@/lib/db";
import { daysBetween,formatDate,labels } from "@/lib/domain";
import { context } from "@/lib/page-data";
import { managers } from "@/lib/session";
const types=["wano_support_visit","peer_review","internal_readiness_review","independent_assurance","regulator_engagement","other"];
const statuses=["planned","confirmed","completed","report_received","follow_up"];
type AssessmentFields={title:string;type:string;status:string;start:string;finish:string;confirmedStart:string|null;confirmedFinish:string|null;scope:string;prerequisites:string;agenda:string;checklist:string;evidencePack:string};
function Fields({a}:{a?:AssessmentFields}){return <><Field name="title" label="Title" value={a?.title}/><Field name="type" label="Event type" value={a?.type} options={types.map(v=>[v,labels(v)])}/><Field name="status" label="Status" value={a?.status} options={statuses.map(v=>[v,labels(v)])}/><Field name="start" label="Start date" value={a?.start} type="date"/><Field name="finish" label="Finish date" value={a?.finish} type="date"/><Field name="confirmedStart" label="Confirmed start" value={a?.confirmedStart} type="date" optional/><Field name="confirmedFinish" label="Confirmed finish" value={a?.confirmedFinish} type="date" optional/>{(["scope","prerequisites","agenda","checklist","evidencePack"] as const).map(k=><Field name={k} label={k==="evidencePack"?"Evidence pack":labels(k)} key={k} value={a?.[k]} type="textarea"/>)}</>;}
export default async function Assessments() {
  const {s,scoped}=await context();
  const assessments=await db.assessment.findMany({where:scoped,include:{coordinator:true,inverseFinding_assessment:{where:{archived:false}},inverseGate_assessment:{where:{archived:false},include:{authority:true,inverseGateCriterion_gate:{include:{evidence:true}},inverseGateDecision_gate:{include:{actor:true},orderBy:{createdAt:"desc"}}}}},orderBy:{start:"asc"}});
  const manage=managers.includes(s.role);
  return <><Heading title="Assessments and visits" description="Manage review windows, findings and independent gate decisions.">{manage&&<Sheet title="Plan assessment" trigger={<button className="button primary">Plan assessment</button>}><Change op="assessment" button="Create assessment"><Field name="code" label="Reference"/><Fields/></Change></Sheet>}</Heading>
  <div className="stack">{assessments.map(a=><div id={a.code} key={a.id}><Panel title={a.code+" · "+a.title} subtitle={labels(a.type)+" · "+formatDate(a.confirmedStart??a.start)+" – "+formatDate(a.confirmedFinish??a.finish)}>
    <div className="pad"><Badge value={a.status}/> {daysBetween(s.project.reportingDate,a.confirmedStart??a.start)>=0&&<span className="muted">{daysBetween(s.project.reportingDate,a.confirmedStart??a.start)} days to start</span>}<dl><dt>Coordinator</dt><dd>{a.coordinator?.name??"Unassigned"}</dd><dt>Scope</dt><dd>{a.scope}</dd><dt>Prerequisites</dt><dd>{a.prerequisites}</dd><dt>Agenda</dt><dd>{a.agenda}</dd><dt>Evidence pack</dt><dd>{a.evidencePack}</dd></dl><h3>Readiness checklist</h3><ul className="list-disc pl-6">{a.checklist.split("\n").map((line,i)=><li key={i}>{line}</li>)}</ul></div>
    {a.inverseFinding_assessment.map(f=><div className="list-row" id={f.code} key={f.id}><span><strong>{f.code} · {f.title}</strong><small>{f.description}</small></span>{!s.readOnly&&<Link className="button" href={"/actions?findingId="+f.id}>Raise action</Link>}</div>)}
    {!s.readOnly&&<div className="list-row"><Link className="text-link" href={"/actions?assessmentId="+a.id}>Raise assessment action</Link></div>}
    {a.inverseGate_assessment.map(g=><details key={g.id} id={g.code}><summary>{g.code} · {g.title} <Badge value={g.outcome}/></summary><div className="pad"><p>Decision authority · {g.authority?.name??"Unassigned"}</p><Table headers={["Gate criterion","Evidence"]} rows={g.inverseGateCriterion_gate.map(c=>[c.title,c.evidence?.code??"Unlinked"])}/><Table headers={["Decision date","Outcome","Rationale","Conditions"]} rows={g.inverseGateDecision_gate.map(d=>[formatDate(d.decisionDate),<Badge key={d.id} value={d.outcome}/>,d.rationale,d.conditions||"—"])}/></div>
    {g.authorityId===s.user.id&&manage&&<Change op="gate" id={g.id} version={g.version} button="Record gate decision"><Field name="outcome" label="Outcome" options={["pending","accepted","conditional","not_accepted"].map(o=>[o,labels(o)])}/><Field name="date" label="Decision date" type="date" value={s.project.reportingDate}/><Field name="conditions" label="Conditions" optional/></Change>}</details>)}
    {manage&&<details><summary>Add finding</summary><Change op="finding" id={a.id} button="Record finding"><Field name="code" label="Finding reference"/><Field name="title" label="Title"/><Field name="description" label="Description" type="textarea"/></Change></details>}
    {manage&&<details><summary>Edit assessment</summary><Change op="assessment" id={a.id} version={a.version}><Fields a={a}/></Change></details>}
  </Panel></div>)}</div></>;
}
