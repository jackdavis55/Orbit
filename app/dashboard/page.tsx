import Link from "next/link";
import { CalendarDays, CalendarRange,ClipboardCheck,ClipboardList,Files,Timer,Gauge } from "lucide-react";
import { Badge,FiltersBar,Heading,Panel,url,Empty } from "@/components/common";
import { HistoryChart } from "@/components/history-chart";
import { Timeline } from "@/components/timeline";
import { context,filterParams,type PageProps } from "@/lib/page-data";
import { db } from "@/lib/db";
import { workData,requirements } from "@/lib/read";
import { dateOnly,daysBetween,formatDate,overdue,progress } from "@/lib/domain";

import { startUpMeasures,startUpMilestoneCode } from "@/lib/start-up";

export default async function Dashboard({searchParams}:PageProps) {
  const [{s,scoped},f]=await Promise.all([context(),filterParams(searchParams)]);
  const date=dateOnly.safeParse(f.date).data??s.project.reportingDate;
  const [items,units,phases,owners,actions,evidence,visits,risks,milestones,req,audit,snapshots,startUp]=await Promise.all([
    workData(s,f),db.unit.findMany({where:scoped}),db.phase.findMany({where:scoped,orderBy:{sequence:"asc"}}),
    db.membership.findMany({where:scoped,include:{user:true}}),db.action.findMany({where:{...scoped,...(f.owner?{ownerId:f.owner}:{}),...(f.unit||f.phase?{work:{...(f.unit?{unitId:f.unit}:{}),...(f.phase?{phaseId:f.phase}:{})}}:{})}}),
    db.evidence.findMany({where:{...scoped,...(f.unit||f.phase||f.owner?{inverseEvidenceLink_evidence:{some:{work:{...(f.unit?{unitId:f.unit}:{}),...(f.phase?{phaseId:f.phase}:{}),...(f.owner?{ownerId:f.owner}:{})}}}}:{})}}),
    db.assessment.findMany({where:{...scoped,start:{gte:date}},orderBy:{start:"asc"},take:5}),
    db.riskOpportunity.findMany({where:{...scoped,status:"open",...(f.owner?{ownerId:f.owner}:{})}}),
    db.milestone.findMany({where:{...scoped,actualDate:null,...(f.owner?{ownerId:f.owner}:{})}}),requirements(s,f),
    db.auditEvent.findMany({where:{...scoped,entity:{in:["Work item","Action","Baseline","Assessment","Gate","Risk or opportunity","Evidence"]}},orderBy:{createdAt:"desc"},take:5}),
    db.snapshot.findMany({where:{...scoped,date:{lte:date}},orderBy:{date:"asc"}}),
    db.milestone.findFirst({where:{...scoped,code:startUpMilestoneCode}})]);
  const startUpPlan=startUpMeasures(date,startUp);
  const late=overdue(actions,date), accepted=evidence.filter(e=>e.status==="accepted").length, work=progress(items);
  const exceptions=milestones.filter(m=>m.forecastDate>m.baselineDate||m.forecastDate<date);
  const points=snapshots.map(snapshot=>({date:snapshot.date,...snapshot.metrics as {progress:number|null;overdue:number|null}}));
  const linked=req.filter(r=>r.inverseRequirementLink_revision.length>0).length;
  const fulfilled=req.filter(r=>r.requirement.fulfilment==="accepted").length;
  const overdueReq=req.filter(r=>r.requirement.targetDate<date&&!["accepted","not_applicable"].includes(r.requirement.fulfilment)).length;
  const workstreams=Array.from(new Map(items.map(w=>[w.streamId,w.stream.name])));
  const metrics=[
    {name:"Schedule progress",value:work.value===null?"Unknown":work.value+"%",detail:work.unknown+" leaf items unassessed",href:url("/roadmap",f),icon:CalendarRange},
    {name:"Milestone exceptions",value:exceptions.length,detail:"Late or forecast beyond baseline",href:"/roadmap#milestones",icon:CalendarDays},
    {name:"Evidence accepted",value:accepted+" / "+evidence.length,detail:"Recorded evidence reviews",href:"/evidence?status=accepted",icon:ClipboardCheck},
    {name:"Overdue open actions",value:late.length,detail:late.filter(a=>a.priority==="P1").length+" priority 1",href:url("/actions",{...f,overdue:"1",date}),icon:ClipboardList}
  ];
  const topRisks=[...risks].sort((a,b)=>b.likelihood*b.impact-a.likelihood*a.impact);
  const options=owners.map(m=>[m.userId,m.user.name] as [string,string]);
  return <><Heading title="Readiness dashboard" description={"Programme delivery and assurance across "+s.project.name+"."}><span className="button"><CalendarDays size={15}/> {formatDate(date)}</span><Link className="button primary" href="/reports">Reporting centre</Link></Heading>
    <div className="metrics start-up-metrics">
      <Link className="metric" href="/roadmap#milestones">
        <span className="metric-top">Estimated Time to Start Up <span className="metric-icon"><Timer size={17}/></span></span>
        <strong>{startUpPlan.estimate}</strong>
        <small>{startUp ? startUp.actualDate && startUp.actualDate <= date ? "Actual milestone · "+formatDate(startUp.actualDate) : "Project-wide planning forecast · "+formatDate(startUp.forecastDate) : startUpPlan.position}</small>
      </Link>
      <Link className="metric" href="/roadmap#milestones">
        <span className="metric-top">OR Pace <span className="metric-icon"><Gauge size={17}/></span></span>
        <strong>{startUpPlan.pace}</strong>
        <small>{startUp ? startUpPlan.position+" · Baseline "+formatDate(startUp.baselineDate) : startUpPlan.position}</small>
      </Link>
    </div>
    <FiltersBar action="/dashboard" filters={{...f,date}} query={false} choices={[{name:"unit",label:"All units",options:units.map(u=>[u.id,u.name])},{name:"phase",label:"All phases",options:phases.map(p=>[p.id,p.name])},{name:"owner",label:"All owners",options}]}/>
    <div className="metrics">{metrics.map(({name,value,detail,href,icon:Icon})=><Link href={href} className="metric" key={name}><span className="metric-top">{name}<span className="metric-icon"><Icon size={17}/></span></span><strong>{value}</strong><small>{detail}</small></Link>)}</div>
    <div className="split"><Panel title="Programme wall map" subtitle="Baseline and forecast by workstream" href={url("/roadmap",f)}><Timeline items={items} today={date} compact/></Panel>
      <Panel title="Priority actions" subtitle="Overdue open actions by priority and due date" href={url("/actions",{...f,overdue:"1",date})}>{late.length?late.slice(0,5).map(a=><Link key={a.id} className="list-row" href={url("/actions/"+a.code,f)}><span><strong>{a.title}</strong><small>{a.code} · {daysBetween(a.due,date)} days overdue</small></span><Badge value={a.priority}/></Link>):<Empty>No overdue actions.</Empty>}</Panel></div>
    <div className="coverage"><Panel title="Owner’s requirements" subtitle="Coverage and fulfilment for effective document revisions" href="/requirements"><div className="pad coverage-grid">
      <Link href={url("/requirements",{...f,unmapped:"1"})}><strong>{linked} / {req.length}</strong><small>Mapped requirements</small></Link>
      <Link href={url("/requirements",{...f,status:"accepted"})}><strong>{fulfilled}</strong><small>Fulfilment accepted</small></Link>
      <Link href={url("/requirements",{...f,overdue:"1",date})}><strong>{overdueReq}</strong><small>Overdue fulfilment</small></Link>
    </div></Panel></div>
    <div className="thirds"><Panel title="Workstream progress" href="/roadmap"><div className="progress-list">{workstreams.map(([id,name])=>{const g=progress(items.filter(w=>w.streamId===id));return <Link className="progress-row" href={url("/roadmap",{...f,stream:id})} key={id} title={g.unknown+" unknown leaf items"}><span>{name}</span><span className="progress-track"><i style={{width:(g.value??0)+"%"}}/></span><span>{g.value===null?"Unknown":g.value+"%"}</span></Link>;})}</div></Panel>
      <Panel title="Upcoming assessments" href="/assessments">{visits.length?visits.slice(0,4).map(v=><Link className="list-row" href={"/assessments#"+v.code} key={v.id}><span><strong>{v.title}</strong><small>{formatDate(v.confirmedStart??v.start)}</small></span><Badge value={v.status}/></Link>):<Empty>No upcoming assessments.</Empty>}</Panel>
      <Panel title="Threats and opportunities" href="/risks">{[...topRisks.filter(r=>r.type==="threat").slice(0,2),...topRisks.filter(r=>r.type==="opportunity").slice(0,2)].map(r=><Link className="list-row" href={"/risks#"+r.code} key={r.id}><span><strong>{r.title}</strong><small>{r.code} · Rating {r.impact*r.likelihood}</small></span><Badge value={r.type}/></Link>)}</Panel></div>
    <div className="coverage split"><Panel title="Recent changes" href="/reports">{audit.length?audit.map(a=><div className="list-row" key={a.id}><span>{a.entity}<small>{a.reason}</small></span><small>{formatDate(a.createdAt.toISOString())}</small></div>):<Empty>No changes have been recorded since the demo seed.</Empty>}</Panel>
      <Panel title="Reporting history" href="/reports"><div className="pad"><p><Files size={14} className="inline"/> Reporting date {formatDate(date)}</p>{points.length&&!(f.unit||f.phase||f.owner)?<HistoryChart points={points}/>:points.length?<p className="muted">The captured snapshots cover the whole project.</p>:<p className="muted">No dated snapshots have been captured.</p>}<p className="muted">For programme planning and assurance. Operating authorisation follows approved site processes.</p></div></Panel></div>
  </>;
}
