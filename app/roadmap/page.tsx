import { db } from "@/lib/db";
import { context,filterParams,type PageProps } from "@/lib/page-data";
import { workData } from "@/lib/read";
import { editors,managers } from "@/lib/session";
import { Badge,FiltersBar,Heading,Panel,Table,url } from "@/components/common";
import { Timeline } from "@/components/timeline";
import { Change,Field } from "@/components/forms";
import { Sheet } from "@/components/ui/primitives";
import { formatDate,labels } from "@/lib/domain";
import Link from "next/link";
export default async function Roadmap({searchParams}:PageProps){
  const [{s,scoped},f]=await Promise.all([context(),filterParams(searchParams)]);
  const [work,streams,milestones,assessments,edges,baselines]=await Promise.all([
    workData(s,f),db.workstream.findMany({where:scoped,orderBy:{sequence:"asc"}}),db.milestone.findMany({where:scoped,orderBy:{forecastDate:"asc"}}),
    db.assessment.findMany({where:scoped}),db.dependency.findMany({where:scoped,include:{predecessor:true,successor:true}}),
    db.baseline.findMany({where:scoped,include:{inverseBaselineItem_baseline:true},orderBy:{createdAt:"desc"}})]);
  const selected=baselines.find(b=>b.id===f.baseline&&b.status==="approved")??baselines.find(b=>b.status==="approved");
  const baseline=new Map(selected?.inverseBaselineItem_baseline.map(b=>[b.workId,b]));
  const items=work.filter(w=>!f.q||[w.code,w.title,w.stream.name].join(" ").toLowerCase().includes(f.q.toLowerCase())).map(w=>({...w,baselineStart:baseline.get(w.id)?.start??w.baselineStart,baselineFinish:baseline.get(w.id)?.finish??w.baselineFinish}));
  const streamOptions=streams.map(w=>[w.id,w.name] as [string,string]);
  const conflicts=edges.filter(e=>items.some(w=>w.id===e.successorId)&&e.predecessor.forecastFinish>e.successor.forecastStart);
  return <><Heading title="Programme wall map" description="Forecast, baseline and management checkpoints across the illustrative roadmap.">
    <Link className="button" href={url("/api/export",{...f,type:"roadmap"})}>Export CSV</Link>
    {editors.includes(s.role)&&<Sheet title="Add work item" trigger={<button className="button primary">Add work item</button>}><Change op="createWork">
      <Field name="code" label="WBS code"/><Field name="title" label="Title"/><Field name="streamId" label="Workstream" options={streamOptions}/>
      <Field name="kind" label="Level" options={["programme","work_package","activity","deliverable"].map(v=>[v,labels(v)])}/>
      <Field name="parentId" label="Parent" optional options={work.map(w=>[w.id,w.code+" "+w.title])}/><Field name="description" label="Description" type="textarea"/><Field name="criteria" label="Acceptance criteria" type="textarea"/><Field name="start" label="Forecast start" type="date"/><Field name="finish" label="Forecast finish" type="date"/>
    </Change></Sheet>}</Heading>
    <FiltersBar action="/roadmap" filters={f} choices={[{name:"stream",label:"All workstreams",options:streamOptions},{name:"baseline",label:"Latest approved baseline",options:baselines.filter(b=>b.status==="approved").map(b=>[b.id,b.title])}]}/>
    <div className="stack"><Panel title={selected?.title??"Working forecast"} subtitle={items.length+" work items · Illustrative local framework"}>
      <Timeline items={items} edges={edges} today={s.project.reportingDate} markers={[...milestones.map(m=>({id:m.id,title:m.title,start:m.forecastDate,finish:m.forecastDate,kind:"milestone" as const})),...assessments.map(a=>({id:a.id,title:a.title,start:a.confirmedStart??a.start,finish:a.confirmedFinish??a.finish,kind:"assessment" as const}))]}/>
    </Panel>
    <div id="milestones"><Panel title="Milestones"><Table headers={["Reference","Milestone","Baseline","Forecast","Actual","Status",...(managers.includes(s.role)?["Edit"]:[])]} rows={milestones.map(m=>[m.code,m.title,formatDate(m.baselineDate),formatDate(m.forecastDate),formatDate(m.actualDate),<Badge key="s" value={m.status}/>,...(managers.includes(s.role)?[<Sheet key="m" title={"Edit "+m.code} trigger={<button className="button">Edit</button>}><Change op="milestone" id={m.id} version={m.version}><MilestoneFields current={m} work={work}/></Change></Sheet>]:[])])}/>{managers.includes(s.role)&&<details><summary>Add milestone</summary><Change op="milestone" button="Add milestone"><Field name="code" label="Reference"/><Field name="baselineDate" label="Baseline date" type="date"/><MilestoneFields work={work}/></Change></details>}</Panel></div>
    <Panel title="Dependency conflicts" subtitle="Predecessor forecast finishes after the successor forecast starts."><Table headers={["Predecessor","Forecast finish","Successor","Forecast start"]} rows={conflicts.map(e=>[e.predecessor.code,formatDate(e.predecessor.forecastFinish),e.successor.code,formatDate(e.successor.forecastStart)])}/></Panel>
    </div></>;
}
function MilestoneFields({current,work}:{current?:{title:string;forecastDate:string;actualDate:string|null;workId:string|null;status:string};work:{id:string;code:string;title:string}[]}) {
  return <><Field name="title" label="Title" value={current?.title}/><Field name="forecastDate" label="Forecast date" type="date" value={current?.forecastDate}/><Field name="actualDate" label="Actual date" type="date" optional value={current?.actualDate}/><Field name="workId" label="Linked work item" optional value={current?.workId} options={work.map(w=>[w.id,w.code+" · "+w.title])}/><Field name="status" label="Status" value={current?.status} options={["planned","at_risk","complete"].map(v=>[v,labels(v)])}/></>;
}
