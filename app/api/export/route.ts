import { session,visibleRestricted } from "@/lib/session";
import { db } from "@/lib/db";
import { csv,overdue } from "@/lib/domain";
import { requirements,workData } from "@/lib/read";
export async function GET(request:Request) {
  const s=await session();
  if(!s) return new Response("Access denied",{status:403});
  const f=Object.fromEntries(new URL(request.url).searchParams);
  const scoped={projectId:s.project.id,archived:false};
  const file=(body:string,name:string,contentType="text/csv; charset=utf-8")=>new Response(body,{headers:{"Content-Type":contentType,"Content-Disposition":'attachment; filename="'+name+'"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  if(f.type==="roadmap") {
    const work=(await workData(s,f)).filter(w=>!f.q||[w.code,w.title,w.stream.name].join(" ").toLowerCase().includes(f.q.toLowerCase()));
    const baseline=await db.baseline.findFirst({where:{...scoped,status:"approved",...(f.baseline?{id:f.baseline}:{})},include:{inverseBaselineItem_baseline:true},orderBy:{approvedAt:"desc"}});
    const dates=new Map(baseline?.inverseBaselineItem_baseline.map(b=>[b.workId,b]));
    return file(csv([["WBS","Title","Workstream","Baseline start","Baseline finish","Forecast start","Forecast finish","Progress","Status"],...work.map(w=>[w.code,w.title,w.stream.name,dates.get(w.id)?.start??w.baselineStart,dates.get(w.id)?.finish??w.baselineFinish,w.forecastStart,w.forecastFinish,w.progress,w.status])]),"orbit-roadmap.csv");
  }
  if(f.type==="actions") {
    let actions=await db.action.findMany({where:{...scoped,...(f.owner?{ownerId:f.owner}:{}),...(f.status?{status:f.status}:{}),...(f.priority?{priority:f.priority}:{}),...(f.unit||f.phase?{work:{...(f.unit?{unitId:f.unit}:{}),...(f.phase?{phaseId:f.phase}:{})}}:{})},orderBy:[{priority:"asc"},{due:"asc"}]});
    if(f.overdue==="1") actions=overdue(actions,f.date??s.project.reportingDate);
    if(f.q) actions=actions.filter(a=>[a.code,a.title,a.description].join(" ").toLowerCase().includes(f.q.toLowerCase()));
    return file(csv([["ID","Title","Priority","Status","Due","Original due"],...actions.map(a=>[a.code,a.title,a.priority,a.status,a.due,a.originalDue])]),"orbit-actions.csv");
  }
  if(f.type==="traceability") {
    const rows=await requirements(s,f);
    return file(csv([["Requirement","Revision","Fulfilment","WBS","Evidence","Gate"],...rows.map(r=>[r.requirement.code,r.documentRevision.number,r.requirement.fulfilment,...(["work","evidence","gate"] as const).map(k=>r.inverseRequirementLink_revision.map(l=>l[k]?.code).filter(Boolean).join(" · "))])]),"orbit-traceability.csv");
  }
  if(f.type==="document") {
    if(!f.doc||f.revision&&!visibleRestricted(s)) return new Response("Unavailable",{status:404});
    const revision=await db.documentRevision.findFirst({where:{...scoped,document:{code:f.doc},...(f.revision&&/^\d+$/.test(f.revision)?{number:Number(f.revision)}:{status:"effective"})},include:{document:true}});
    if(!revision) return new Response("Unavailable",{status:404});
    const rows=await requirements(s,{doc:f.doc,revision:f.revision,history:f.revision?"1":undefined});
    const body=[revision.document.code+" · "+revision.document.title,"Revision "+revision.number+" · "+revision.status,"Effective date "+(revision.effectiveDate??"—"),"Illustrative local document",revision.content,...rows.map(r=>[r.requirement.code+" "+r.title,r.statement,"Source "+(r.source?.code??"Unmapped")+" "+(r.source?.edition??"")+" "+r.clause].join("\n"))].join("\n\n");
    return file(body,"orbit-controlled-document.md","text/plain; charset=utf-8");
  }
  return new Response("Choose a supported export.",{status:400});
}
