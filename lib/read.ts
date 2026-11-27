import { db } from "./db";
import { rank } from "./domain";
import { Session, visibleRestricted } from "./session";

export type Filters = Record<string,string|undefined>;
export async function requirements(s:Session, f:Filters) {
  const scoped = {projectId:s.project.id, archived:false};
  const historical = f.history === "1" && visibleRestricted(s);
  const rows = await db.requirementRevision.findMany({where:{...scoped,
    requirement:{...scoped, ...(visibleRestricted(s)?{}:{restricted:false}), ...(f.doc?{document:{code:f.doc}}:{}),
      ...(f.owner?{ownerId:f.owner}:{}), ...(f.status?{fulfilment:f.status}:{}), ...(f.stream?{streamId:f.stream}:{}),
      ...(f.unit || f.phase ? {inverseRequirementApplicability_requirement:{some:{...(f.unit?{unitId:f.unit}:{}),...(f.phase?{phaseId:f.phase}:{})}}}:{}),
    }, documentRevision:{...scoped,...(historical?{}:{status:"effective"}),...(f.revision && /^\d+$/.test(f.revision)?{number:Number(f.revision)}:{})},
    ...(f.source?{source:{code:f.source}}:{}),
    ...(f.unmapped==="1"?{inverseRequirementLink_revision:{none:{archived:false}}}:{}),
  },include:{requirement:{include:{document:true,section:true,owner:true,team:true,inverseRequirementTag_requirement:true,inverseRequirementApplicability_requirement:{include:{unit:true,phase:true}}}},
    documentRevision:true,source:true,inverseRequirementLink_revision:{where:{archived:false},include:{work:true,milestone:true,gate:true,action:true,finding:true,risk:true,evidence:true}}},
  orderBy:[{requirement:{code:"asc"}},{documentRevision:{number:"desc"}}]});
  return rows.filter(r => f.overdue !== "1" || r.requirement.targetDate < (f.date ?? s.project.reportingDate) && !["accepted","not_applicable"].includes(r.requirement.fulfilment))
    .map(r => ({...r, rank:rank(f.q??"",r.requirement.code,r.title,[r.statement,r.rationale,r.expectedContents,r.clause,r.source?.code,r.source?.title,r.requirement.section.title,r.requirement.section.content,...r.requirement.inverseRequirementTag_requirement.map(t=>t.label)].join(" "))}))
    .filter(r => r.rank).sort((a,b)=>b.rank-a.rank);
}
export async function workData(s:Session,f:Filters={}) {
  const scoped={projectId:s.project.id,archived:false};
  return db.workItem.findMany({where:{...scoped,...(f.unit?{unitId:f.unit}:{}),...(f.phase?{phaseId:f.phase}:{}),...(f.owner?{ownerId:f.owner}:{}),...(f.stream?{streamId:f.stream}:{})},include:{stream:true,owner:true},orderBy:[{stream:{sequence:"asc"}},{sequence:"asc"}]});
}
