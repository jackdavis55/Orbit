import Link from "next/link";
import { db } from "@/lib/db";
import { context,filterParams,type PageProps } from "@/lib/page-data";
import { editors,coordinators } from "@/lib/session";
import { dateOnly,daysBetween,formatDate,overdue,transitions,labels } from "@/lib/domain";
import { Badge,FiltersBar,Heading,Panel,Table,url } from "@/components/common";
import { Change,Field } from "@/components/forms";
import { Sheet } from "@/components/ui/primitives";

export default async function Actions({searchParams}:PageProps) {
  const [{s,scoped},f]=await Promise.all([context(),filterParams(searchParams)]);
  const [rows,members,work,findings,visits,risks]=await Promise.all([
    db.action.findMany({where:{...scoped,...(f.owner?{ownerId:f.owner}:{}),...(f.status?{status:f.status}:{}),...(f.priority?{priority:f.priority}:{}),...(f.unit||f.phase?{work:{...(f.unit?{unitId:f.unit}:{}),...(f.phase?{phaseId:f.phase}:{})}}:{})},include:{owner:true,assignee:true},orderBy:[{priority:"asc"},{due:"asc"}]}),
    db.membership.findMany({where:scoped,include:{user:true}}),db.workItem.findMany({where:scoped}),db.finding.findMany({where:scoped}),db.assessment.findMany({where:scoped}),db.riskOpportunity.findMany({where:scoped})]);
  const date=dateOnly.safeParse(f.date).data??s.project.reportingDate;
  const late=overdue(rows,date);
  const list=(f.overdue==="1"?late:rows).filter(r=>!f.q||[r.code,r.title,r.description].join(" ").toLowerCase().includes(f.q.toLowerCase()));
  const choices=[{name:"status",label:"All statuses",options:Object.keys(transitions).map(k=>[k,labels(k)] as [string,string])},{name:"priority",label:"All priorities",options:["P1","P2","P3","P4"].map(k=>[k,k] as [string,string])},{name:"owner",label:"All owners",options:members.map(m=>[m.userId,m.user.name] as [string,string])},{name:"overdue",label:"All due dates",options:[["1","Overdue only"]] as [string,string][]}];
  return <><Heading title="Action register" description="Track corrective actions, ownership, due dates and independent verification.">
    <Link className="button" href={url("/api/export",{...f,type:"actions",date})}>Export CSV</Link>
    {[...editors,...coordinators].includes(s.role)&&<Sheet title="Raise action" trigger={<button className="button primary">Raise action</button>}><Change op="actionCreate" button="Create draft">
      <Field name="title" label="Title"/><Field name="description" label="Description" type="textarea"/><Field name="category" label="Category" options={[["delivery","Delivery"],["assurance","Assurance"]]}/><Field name="priority" label="Priority" options={["P1","P2","P3","P4"].map(p=>[p,p])}/><Field name="due" label="Due date" type="date" value={date}/>
      <Field name="workId" label="Linked work item" value={f.workId} optional options={work.map(w=>[w.id,w.code+" · "+w.title])}/><Field name="findingId" label="Finding" value={f.findingId} optional options={findings.map(w=>[w.id,w.code+" · "+w.title])}/><Field name="assessmentId" label="Assessment" value={f.assessmentId} optional options={visits.map(w=>[w.id,w.code+" · "+w.title])}/><Field name="riskId" label="Risk or opportunity" value={f.riskId} optional options={risks.map(w=>[w.id,w.code+" · "+w.title])}/>
    </Change></Sheet>}</Heading>
    <FiltersBar action="/actions" filters={f} choices={choices}/>
    <div className="coverage-grid coverage">{[[1,7,"1–7"],[8,30,"8–30"],[31,Infinity,"31+"]].map(([low,high,label])=><Link href={url("/actions",{...f,overdue:"1"})} key={label}><strong>{late.filter(a=>daysBetween(a.due,date)>=Number(low)&&daysBetween(a.due,date)<=Number(high)).length}</strong><small>{label} days overdue</small></Link>)}</div>
    {coordinators.includes(s.role)&&list.some(a=>a.status==="triaged")&&<div className="coverage"><Sheet title="Assign triaged actions" trigger={<button className="button">Bulk assign</button>}><Change op="bulkAssign" button="Assign selected"><Field name="assigneeId" label="Assignee" options={members.map(m=>[m.userId,m.user.name])}/>{list.filter(a=>a.status==="triaged").map(a=><label key={a.id} style={{display:"flex",alignItems:"center"}}><input name="actionIds" value={a.id} type="checkbox" style={{width:"auto"}}/>{a.code} · {a.title}</label>)}</Change></Sheet></div>}
    <Panel title="Actions" subtitle={list.length+" records · Reporting date "+formatDate(date)}><Table headers={["Action","Priority","Status","Accountable owner","Assignee","Due date"]} rows={list.map(a=>[<Link className="text-link" key={a.id} href={url("/actions/"+a.code,f)}>{a.code} · {a.title}</Link>,<Badge key="p" value={a.priority}/>,<Badge key="s" value={a.status}/>,a.owner?.name??"Unassigned",a.assignee?.name??"Unassigned",<span key="d" className={late.some(l=>l.id===a.id)?"error":""}>{formatDate(a.due)}</span>])}/></Panel>
  </>;
}
