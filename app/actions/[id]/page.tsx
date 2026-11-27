import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { context,filterParams,type PageProps } from "@/lib/page-data";
import { editors,coordinators,reviewers } from "@/lib/session";
import { formatDate,labels,transitions } from "@/lib/domain";
import { Badge,Heading,Panel,Table,url } from "@/components/common";
import { Change,Field } from "@/components/forms";
export default async function ActionDetail({params,searchParams}:PageProps&{params:Promise<{id:string}>}) {
  const [{id},{s,scoped},f]=await Promise.all([params,context(),filterParams(searchParams)]);
  const a=await db.action.findFirst({where:{...scoped,OR:[{id},{code:id}]},include:{owner:true,assignee:true,verifier:true,work:true,assessment:true,finding:true,risk:true}});
  if(!a) notFound();
  const [audit,comments,history,evidence,links,members]=await Promise.all([
    db.auditEvent.findMany({where:{...scoped,entityId:a.id},include:{actor:true},orderBy:{createdAt:"desc"}}),
    db.actionComment.findMany({where:{...scoped,actionId:a.id},include:{actor:true},orderBy:{createdAt:"desc"}}),
    db.actionTransition.findMany({where:{...scoped,actionId:a.id},include:{actor:true},orderBy:{createdAt:"desc"}}),
    db.evidence.findMany({where:{...scoped,status:{in:["accepted","submitted"]}}}),
    db.evidenceLink.findMany({where:{...scoped,actionId:a.id},include:{evidence:true}}),db.membership.findMany({where:scoped,include:{user:true}})]);
  const canEdit=[...editors,...coordinators].includes(s.role);
  const steps=(transitions[a.status]??[]).filter(step=>["triaged","assigned","rejected","deferred","reopened"].includes(step)?coordinators.includes(s.role):step==="closed"||a.status==="awaiting_verification"?reviewers.includes(s.role):canEdit);
  return <><Heading title={a.title} description={a.code+" · "+a.source} parent={["Actions",url("/actions",f)]}><Badge value={a.priority}/><Badge value={a.status}/></Heading>
    <div className="split"><div className="stack"><Panel title="Action details"><div className="pad"><p>{a.description}</p><dl><dt>Priority rationale</dt><dd>{a.rationale}</dd><dt>Accountable owner</dt><dd>{a.owner?.name??"Unassigned"}</dd><dt>Assignee</dt><dd>{a.assignee?.name??"Unassigned"}</dd><dt>Verifier</dt><dd>{a.verifier?.name??"Unassigned"}</dd><dt>Due date</dt><dd>{formatDate(a.due)}</dd><dt>Original due date</dt><dd>{formatDate(a.originalDue)}</dd><dt>Disposition</dt><dd>{a.disposition??"Pending"}</dd>{a.work&&<><dt>Work item</dt><dd><Link className="text-link" href={"/work/"+a.work.code}>{a.work.code} · {a.work.title}</Link></dd></>}{a.finding&&<><dt>Finding</dt><dd><Link className="text-link" href={"/assessments#"+a.finding.code}>{a.finding.title}</Link></dd></>}{a.assessment&&<><dt>Assessment</dt><dd><Link className="text-link" href={"/assessments#"+a.assessment.code}>{a.assessment.title}</Link></dd></>}{a.risk&&<><dt>Risk</dt><dd><Link className="text-link" href={"/risks#"+a.risk.code}>{a.risk.title}</Link></dd></>}</dl><p className="muted">Use approved site processes for safety-significant matters.</p></div></Panel>
    <Panel title="Completion evidence"><Table headers={["Reference","Evidence","Review status"]} rows={links.map(l=>[l.evidence.code,<Link className="text-link" key={l.id} href={"/evidence#"+l.evidence.code}>{l.evidence.title}</Link>,<Badge key="s" value={l.evidence.status}/>])}/></Panel>
    <Panel title="Comments">{comments.map(c=><div className="list-row" key={c.id}><span>{c.body}<small>{c.actor.name} · {formatDate(c.createdAt.toISOString())}</small></span></div>)}{[...editors,...coordinators,...reviewers].includes(s.role)&&<Change op="actionComment" id={a.id} reason={false} button="Add comment"><Field name="body" label="Comment" type="textarea"/></Change>}</Panel>
    <Panel title="Transition and audit history"><Table headers={["Date","Actor","Transition","Reason"]} rows={[...history.map(h=>[formatDate(h.createdAt.toISOString()),h.actor.name,labels(h.fromStatus)+" → "+labels(h.toStatus),h.reason]),...audit.filter(x=>!history.some(h=>h.reason===x.reason&&h.actorId===x.actorId)).map(h=>[formatDate(h.createdAt.toISOString()),h.actor.name,"Record change",h.reason])]}/></Panel></div>
    <div className="stack">{steps.length>0&&<Panel title="Workflow">{steps.map(step=><details key={step}><summary>{step==="closed"?"Verify and close":step==="in_progress"&&a.status==="awaiting_verification"?"Reject closure":labels(step)}</summary><Change op="actionStep" id={a.id} version={a.version} button={step==="closed"?"Verify and close":"Record transition"}><input type="hidden" name="step" value={step}/>{step==="assigned"&&<Field name="assigneeId" label="Assignee" options={members.map(m=>[m.userId,m.user.name])}/>} {step==="awaiting_verification"&&<Field name="evidenceId" label="Completion evidence" options={evidence.map(e=>[e.id,e.code+" · "+e.title])}/>}</Change></details>)}</Panel>}
    {canEdit&&<Panel title="Due-date extension" subtitle={a.proposedDue?"Proposed "+formatDate(a.proposedDue)+" · "+a.extensionReason:undefined}>{a.proposedDue&&coordinators.includes(s.role)&&a.extensionRequesterId!==s.user.id?<Change op="approveExtension" id={a.id} version={a.version} button="Approve extension"/>:<Change op="actionExtension" id={a.id} version={a.version} button="Request extension"><Field name="due" label="Proposed due date" type="date"/></Change>}</Panel>}</div></div></>;
}
