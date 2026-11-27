import Link from "next/link";
import { notFound,redirect } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Download,FileText } from "lucide-react";
import { db } from "@/lib/db";
import { context,filterParams,type PageProps } from "@/lib/page-data";
import { requirements,type Filters } from "@/lib/read";
import { editors,managers,reviewers,visibleRestricted } from "@/lib/session";
import { formatDate,labels } from "@/lib/domain";
import { Badge,Empty,FiltersBar,Heading,Panel,Table,url } from "./common";
import { Tabs,Sheet } from "./ui/primitives";
import { RequirementImport } from "./requirement-import";
import { Change,Field } from "./forms";

const statuses=["not_assessed","gap_identified","planned","in_progress","submitted_for_review","accepted","not_applicable"];
const routes={work:"/work/",milestone:"/roadmap#milestones",gate:"/assessments#",action:"/actions/",finding:"/assessments#",risk:"/risks#",evidence:"/evidence#"};
function snippet(value:string,q:string) {
  const match=q.trim().split(/\s+/).filter(Boolean).map(t=>value.toLowerCase().indexOf(t.toLowerCase())).find(i=>i>=0);
  if(match===undefined) return value.slice(0,105);
  const token=q.trim().split(/\s+/).find(t=>value.toLowerCase().slice(match).startsWith(t.toLowerCase()))??"";
  return <>{match>30?"…":""}{value.slice(Math.max(0,match-30),match)}<mark>{value.slice(match,match+token.length)}</mark>{value.slice(match+token.length,match+token.length+85)}</>;
}
export async function RequirementsCentre({searchParams,code}:{searchParams:PageProps["searchParams"];code?:string}) {
  const [{s,scoped},f]=await Promise.all([context(),filterParams(searchParams)]);
  if(code && f.revision && !visibleRestricted(s)) notFound();
  const [rows,docs,members,units,phases,streams,sources,selectedRows]=await Promise.all([
    requirements(s,f),db.requirementDocument.findMany({where:scoped,include:{inverseRequirementSection_document:{where:{archived:false}}},orderBy:{code:"asc"}}),
    db.membership.findMany({where:scoped,include:{user:true}}),db.unit.findMany({where:scoped}),db.phase.findMany({where:scoped}),db.workstream.findMany({where:scoped}),db.sourceReference.findMany({where:scoped}),
    code?requirements(s,{history:f.revision?"1":undefined,revision:f.revision}):Promise.resolve([])]);
  const filtered=rows.filter(r=>!f.section||r.requirement.section.code===f.section);
  if(!code && f.q && filtered[0]?.requirement.code.toLowerCase()===f.q.trim().toLowerCase() && f.jump==="1") redirect(url("/requirements/"+filtered[0].requirement.code,{...f,jump:undefined}));
  const page=Math.min(Math.ceil(filtered.length/12)||1,Math.max(1,Number.parseInt(f.page??"1",10)||1));
  const pageItems=filtered.slice((page-1)*12,page*12);
  const selected=code?selectedRows.find(r=>r.requirement.code===code||r.requirementId===code):pageItems[0];
  if(code&&!selected) notFound();
  const doc=docs.find(d=>d.code===f.doc)??selected?.requirement.document;
  const revisions=doc?await db.documentRevision.findMany({where:{...scoped,documentId:doc.id,...(visibleRestricted(s)||editors.includes(s.role)?{}:{status:{in:["effective","superseded"]}})},include:{author:true,reviewer:true,approver:true,inverseRequirementChangeImpact_revision:true},orderBy:{number:"desc"}}):[];
  const approved=revisions.find(r=>r.status==="effective");
  const targets=selected&&editors.includes(s.role)?await Promise.all([db.workItem.findMany({where:scoped}),db.milestone.findMany({where:scoped}),db.gate.findMany({where:scoped}),db.action.findMany({where:scoped}),db.finding.findMany({where:scoped}),db.riskOpportunity.findMany({where:scoped}),db.evidence.findMany({where:scoped})]):[];
  const to=(p:string,values:Filters)=>url(p,{...f,...values});
  return <><Heading title="Owner’s requirements" description="Controlled documents, atomic requirements and fulfilment evidence.">{doc&&<Link className="button" href={url("/api/export",{type:"document",doc:doc.code,revision:f.revision})}><Download size={15}/> Export document</Link>}{doc&&editors.includes(s.role)&&<Sheet title={"Create draft for "+doc.code} trigger={<button className="button primary">Create draft revision</button>}><Change op="documentDraft" id={doc.id} button="Create draft"><Field name="content" label="Document content (Markdown)" type="textarea" value={approved?.content}/><Field name="impact" label="Impact assessment" type="textarea"/></Change></Sheet>}</Heading>
  <FiltersBar action="/requirements" filters={f} choices={[
    {name:"doc",label:"All documents",options:docs.map(d=>[d.code,d.code+" "+d.title])},{name:"status",label:"All fulfilment statuses",options:statuses.map(a=>[a,labels(a)])},
    {name:"owner",label:"All owners",options:members.map(m=>[m.userId,m.user.name])},{name:"unit",label:"All units",options:units.map(u=>[u.id,u.name])},
    {name:"phase",label:"All phases",options:phases.map(p=>[p.id,p.name])},{name:"stream",label:"All workstreams",options:streams.map(w=>[w.id,w.name])},
    {name:"source",label:"All sources",options:sources.map(a=>[a.code,a.code])},...(visibleRestricted(s)?[{name:"history",label:"Effective revisions only",options:[["1","Include draft and historical revisions"]] as [string,string][]},{name:"revision",label:"Any revision number",options:Array.from({length:Math.max(3,...revisions.map(r=>r.number))},(_,i)=>[String(i+1),"Revision "+(i+1)] as [string,string])}]:[])]}/>
  <div className="requirements">
    <Panel title="Document suite" subtitle="Illustrative local documents"><div className="document-tree">{docs.map(d=><details key={d.id} open={doc?.id===d.id||undefined}><summary>{d.code} · {d.title}</summary><Link aria-current={f.doc===d.code&&!f.section} href={to("/requirements",{doc:d.code,section:undefined,page:undefined,revision:undefined})}>All sections</Link>{d.inverseRequirementSection_document.map(sec=><Link key={sec.id} aria-current={f.doc===d.code&&f.section===sec.code} href={to("/requirements",{doc:d.code,section:sec.code,page:undefined,revision:undefined})}>{sec.code} · {sec.title}</Link>)}</details>)}</div></Panel>
    <Panel title="Requirements register" subtitle={filtered.length+" matching records"}><div className="req-list">{pageItems.length?pageItems.map(r=><Link className="list-row" key={r.id} aria-current={r.id===selected?.id} href={to("/requirements/"+r.requirement.code,{revision:f.history==="1"?String(r.documentRevision.number):undefined})}><span><small>{r.requirement.code} · Rev {r.documentRevision.number}</small><strong>{r.title}</strong>{f.q&&<small>{snippet([r.rationale,r.statement,r.source?.code,r.source?.title,r.clause,r.expectedContents].join(" "),f.q)}</small>}<small>{labels(r.requirement.fulfilment)} · {labels(r.documentRevision.status)}</small></span></Link>):<Empty/>}</div>
    {filtered.length>12&&<div className="pad heading-tools">{page>1&&<Link className="button" href={to("/requirements",{page:String(page-1)})}>Previous</Link>}<span>Page {page} of {Math.ceil(filtered.length/12)}</span>{page*12<filtered.length&&<Link className="button" href={to("/requirements",{page:String(page+1)})}>Next</Link>}</div>}</Panel>
    {selected?<Panel title={selected.requirement.code+" · "+selected.title} subtitle={(doc?.code??"")+" · Revision "+selected.documentRevision.number}>
      <div className="pad"><Badge value={selected.documentRevision.status}/> <Badge value={selected.documentRevision.status==="effective"?selected.requirement.fulfilment:"historical_revision"}/><p className="mt-2">{selected.statement}</p></div>
      <Tabs items={[
        ["Rationale",<div key="r"><h3>Why this is needed</h3><p>{selected.rationale}</p><dl><dt>Owner</dt><dd>{selected.requirement.owner?.name??"Unassigned"}</dd><dt>Team</dt><dd>{selected.requirement.team?.name??"Unassigned"}</dd><dt>Target</dt><dd>{formatDate(selected.requirement.targetDate)}</dd><dt>Applicability</dt><dd>{selected.requirement.inverseRequirementApplicability_requirement.map(a=>[a.unit?.name,a.phase?.name].filter(Boolean).join(" · ")).join(", ")||"Unspecified"}</dd></dl></div>],
        ["Content",<div className="stack" key="c"><div><h3>Expected content</h3><p>{selected.expectedContents}</p></div><div><h3>Acceptance criteria</h3><p>{selected.criteria}</p><p>{selected.verification}</p></div><div><h3>Source</h3><p>{selected.source?.title??"Unmapped"} · {selected.source?.edition} · {selected.clause}</p></div><div className="prose"><h3>Controlled document</h3><ReactMarkdown skipHtml disallowedElements={["img"]}>{selected.documentRevision.content}</ReactMarkdown></div></div>],
        ["Traceability",<div key="t"><Table headers={["Type","Record"]} rows={selected.inverseRequirementLink_revision.flatMap(l=>Object.entries(routes).flatMap(([kind,route])=>{const target=l[kind as keyof typeof routes];return target?[[labels(kind),<Link className="text-link" href={route+(kind==="milestone"?"":target.code)} key={l.id+kind}>{target.code} · {target.title}</Link>]]:[];}))}/>
          {targets.length>0&&Object.entries(routes).map(([kind],index)=><details key={kind}><summary>Link {kind}</summary><Change op="requirementLink" id={selected.id} button="Add link"><input type="hidden" name="kind" value={kind}/><Field name="target" label="Target record" options={targets[index].map(t=>[t.id,t.code+" · "+t.title])}/></Change></details>)}</div>],
        ["Evidence",<div key="e"><Table headers={["Evidence","Status"]} rows={selected.inverseRequirementLink_revision.filter(l=>l.evidence).map(l=>[<Link className="text-link" key={l.id} href={"/evidence#"+l.evidence!.code}>{l.evidence!.title}</Link>,<Badge key="s" value={l.evidence!.status}/>])}/>
        {(editors.includes(s.role)||reviewers.includes(s.role))&&selected.documentRevision.status==="effective"&&<Change op="requirementDecision" id={selected.id} version={selected.requirement.version} button="Record fulfilment decision"><Field name="outcome" label="Fulfilment outcome" options={statuses.filter(v=>!["accepted","not_applicable"].includes(v)||reviewers.includes(s.role)).map(v=>[v,labels(v)])}/></Change>}</div>],
        ["Revision history",<div key="h">{revisions.map(r=><details key={r.id}><summary><FileText size={13} className="inline"/> Revision {r.number} · {labels(r.status)}</summary><div className="pad"><dl><dt>Author</dt><dd>{r.author.name}</dd><dt>Reviewer</dt><dd>{r.reviewer?.name??"—"}</dd><dt>Approver</dt><dd>{r.approver?.name??"—"}</dd><dt>Effective date</dt><dd>{formatDate(r.effectiveDate)}</dd><dt>Change rationale</dt><dd>{r.rationale}</dd><dt>Impact</dt><dd>{r.impact}</dd></dl>{Boolean(r.inverseRequirementChangeImpact_revision.length)&&<Badge value="needs_reassessment"/>}{visibleRestricted(s)&&<Link className="text-link" href={to("/requirements/"+selected.requirement.code,{revision:String(r.number),history:"1"})}>Open exact revision</Link>}<div className="prose"><ReactMarkdown skipHtml disallowedElements={["img"]}>{r.content}</ReactMarkdown></div></div>
          {approved&&r.id!==approved.id&&<details><summary>Compare with effective revision {approved.number}</summary><div className="pad revision-compare"><div className="prose"><h3>Effective revision {approved.number}</h3><ReactMarkdown skipHtml disallowedElements={["img"]}>{approved.content}</ReactMarkdown></div><div className="prose"><h3>Revision {r.number}</h3><ReactMarkdown skipHtml disallowedElements={["img"]}>{r.content}</ReactMarkdown></div></div></details>}
          {r.status==="draft"&&(r.authorId===s.user.id||managers.includes(s.role))&&<><details><summary>Edit draft Markdown</summary><Change op="documentEdit" id={r.id} version={r.version}><Field name="content" label="Document content (Markdown)" value={r.content} type="textarea"/><Field name="impact" label="Impact assessment" value={r.impact} type="textarea"/></Change></details><details><summary>Import atomic requirements</summary><RequirementImport id={r.id} version={r.version} code={doc!.code}/></details></>}
          {r.status==="draft"&&editors.includes(s.role)&&<Change op="documentWorkflow" id={r.id} version={r.version} button="Submit for review"><input type="hidden" name="step" value="review"/></Change>}
          {r.status==="review"&&!r.reviewerId&&reviewers.includes(s.role)&&<Change op="documentWorkflow" id={r.id} version={r.version} button="Record review"><input type="hidden" name="step" value="reviewed"/></Change>}
          {r.status==="review"&&r.reviewerId&&managers.includes(s.role)&&<Change op="documentWorkflow" id={r.id} version={r.version} button="Approve revision"><input type="hidden" name="step" value="approved"/></Change>}
          {r.status==="approved"&&managers.includes(s.role)&&<Change op="documentWorkflow" id={r.id} version={r.version} button="Make effective"><input type="hidden" name="step" value="effective"/><Field name="date" label="Effective date" type="date" value={s.project.reportingDate}/></Change>}
        </details>)}</div>],
      ]}/>
    </Panel>:<Panel title="Requirement detail"><Empty>Select a requirement from the register.</Empty></Panel>}
  </div></>;
}
