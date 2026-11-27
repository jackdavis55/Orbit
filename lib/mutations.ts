"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db } from "./db";
import { Prisma } from "./generated/client";
import { dateOnly,dateRange,reaches,transitions,progress,overdue,daysBetween } from "./domain";
import { session, editors, managers, coordinators, reviewers } from "./session";
import { defaultRouting,matrixSchema,routingSchema } from "./configuration";
import { parseRequirementImport } from "./requirement-import";
import { redirect } from "next/navigation";

const text = z.string().trim().min(1).max(10000);
const small = z.string().trim().min(1).max(200);
const idSchema = z.string().min(1).max(100);
const versionSchema = z.coerce.number().int().nonnegative();
class ChangeError extends Error {}
function assert(value:unknown,message:string): asserts value {
  if (!value) throw new ChangeError(message);
}
export async function switchPersona(data:FormData) {
  const s=await session();
  if (!s || s.readOnly) return;
  const id=idSchema.parse(data.get("persona"));
  const member=await db.membership.findFirst({where:{projectId:s.project.id,userId:id,archived:false}});
  if (!member) return;
  (await cookies()).set("orbit-persona",id,{httpOnly:true,sameSite:"strict",path:"/"});
  revalidatePath("/","layout");
  redirect("/dashboard");
}
export async function switchProject(data:FormData) {
  const s=await session();
  if (!s || s.readOnly) return;
  const projectId=idSchema.parse(data.get("project"));
  const allowed=await db.membership.findFirst({where:{projectId,userId:s.user.id,archived:false,project:{demo:true,archived:false}}});
  if(!allowed) return;
  (await cookies()).set("orbit-project",projectId,{httpOnly:true,sameSite:"strict",path:"/"});
  revalidatePath("/","layout");
  redirect("/dashboard");
}
export async function mutate(_state:string, data:FormData):Promise<string> {
  const s=await session();
  if (!s || s.readOnly) return "Access denied.";
  const input=Object.fromEntries(data);
  const projectId=s.project.id, actorId=s.user.id;
  const scoped={projectId,archived:false};
  const pick=(key:string)=>text.parse(input[key]);
  const optional=(key:string)=> input[key] ? idSchema.parse(input[key]) : null;
  const version=()=>versionSchema.parse(input.version);
  const allow=(roles:string[])=>assert(roles.includes(s.role),"Your role cannot perform this change.");
  try {
    await db.$transaction(async tx=>{
      const op=small.parse(input.op);
      const id=()=>idSchema.parse(input.id);
      const audit=async (entity:string,entityId:string,before:unknown,after:unknown,reason:string)=>{
        const json=(value:unknown): Prisma.InputJsonValue | undefined => value == null ? undefined : JSON.parse(JSON.stringify(value));
        await tx.auditEvent.create({data:{projectId,actorId,entity,entityId,before:json(before),after:json(after),reason}});
      };
      const member=async (userId:string)=>assert(await tx.membership.findFirst({where:{...scoped,userId}}),"Choose a project member.");
      const reason=()=>pick("reason");
      const fresh=(row:{version:number})=>assert(row.version===version(),"This record changed. Reload before editing.");
      switch(op) {
        case "forecast": {
          allow(editors);
          const prev=await tx.workItem.findFirstOrThrow({where:{...scoped,id:id()}});
          fresh(prev);
          const {start,finish}=dateRange.parse(input);
          const p=input.progress===""?null:z.coerce.number().int().min(0).max(100).parse(input.progress);
          const parentId=optional("parentId");
          if(parentId!==prev.parentId){
            const rows=await tx.workItem.findMany({where:scoped});
            assert(!parentId || rows.some(row=>row.id===parentId && row.streamId===prev.streamId),"Choose a parent in this workstream.");
            assert(!parentId || !reaches(rows.flatMap(row=>row.parentId?[{from:row.parentId,to:row.id}]:[]),prev.id,parentId),"Parent cycle prohibited.");
          }
          const updated=await tx.workItem.update({where:{id:prev.id,version:prev.version},data:{forecastStart:start,forecastFinish:finish,parentId,progress:p,version:{increment:1}}});
          await audit("Work item",prev.id,prev,updated,reason());
          break;
        }
        case "createWork": {
          allow(editors);
          const {start,finish}=dateRange.parse(input);
          const streamId=pick("streamId");
          const parentId=optional("parentId");
          if(parentId) assert(await tx.workItem.findFirst({where:{...scoped,id:parentId,streamId}}),"Choose a parent in this workstream.");
          const row=await tx.workItem.create({data:{projectId,code:small.parse(input.code),title:pick("title"),description:pick("description"),criteria:pick("criteria"),kind:z.enum(["programme","work_package","activity","deliverable"]).parse(input.kind),sequence:99,streamId,parentId,ownerId:actorId,baselineStart:start,baselineFinish:finish,forecastStart:start,forecastFinish:finish,weight:1,status:"planned",blockers:""}});
          await audit("Work item",row.id,null,row,reason()); break;
        }
        case "archiveWork": {
          allow(managers);
          const prev=await tx.workItem.findFirstOrThrow({where:{...scoped,id:id()}});
          fresh(prev);
          assert(!await tx.workItem.count({where:{...scoped,parentId:prev.id}}),"Archive child records first.");
          const updated=await tx.workItem.update({where:{id:prev.id,version:prev.version},data:{archived:true,version:{increment:1}}});
          await audit("Work item",prev.id,prev,updated,reason()); break;
        }
        case "dependency": {
          allow(editors);
          const predecessorId=pick("predecessorId"), successorId=id();
          assert(await tx.workItem.count({where:{...scoped,id:{in:[predecessorId,successorId]}}})===2,"Choose two distinct items in this project.");
          const edges=await tx.dependency.findMany({where:scoped});
          assert(!reaches(edges.map(e=>({from:e.predecessorId,to:e.successorId})),successorId,predecessorId),"Dependency cycle prohibited.");
          const row=await tx.dependency.create({data:{projectId,predecessorId,successorId}});
          await audit("Dependency",row.id,null,row,reason()); break;
        }
        case "baseline": {
          allow(managers);
          if(input.id) {
            const prev=await tx.baseline.findFirstOrThrow({where:{...scoped,id:id(),status:"draft"}});
            fresh(prev);
            const updated=await tx.baseline.update({where:{id:prev.id,version:prev.version},data:{status:"approved",approverId:actorId,approvedAt:new Date(),version:{increment:1}}});
            await audit("Baseline",prev.id,prev,updated,reason());
          } else {
            const items=await tx.workItem.findMany({where:scoped});
            const baseline=await tx.baseline.create({data:{projectId,code:small.parse(input.code),title:pick("title"),status:"draft",reason:reason()}});
            await tx.baselineItem.createMany({data:items.map(w=>({projectId,baselineId:baseline.id,workId:w.id,start:w.forecastStart,finish:w.forecastFinish}))});
            await audit("Baseline",baseline.id,null,baseline,reason());
          }
          break;
        }
        case "source": {
          allow(managers);
          const url=input.url?z.url({protocol:/^https?$/}).parse(input.url):null;
          const row=await tx.sourceReference.create({data:{projectId,code:small.parse(input.code),title:pick("title"),edition:pick("edition"),section:pick("section"),applicability:pick("applicability"),interpretation:pick("interpretation"),url}});
          await audit("Source reference",row.id,null,row,reason()); break;
        }
        case "documentDraft": {
          allow(editors);
          const document=await tx.requirementDocument.findFirstOrThrow({where:{...scoped,id:id()}});
          const revisions=await tx.documentRevision.findMany({where:{...scoped,documentId:document.id},orderBy:{number:"desc"}});
          const base=revisions.find(r=>r.status==="effective");
          const row=await tx.documentRevision.create({data:{projectId,documentId:document.id,number:(revisions[0]?.number??0)+1,status:"draft",content:pick("content"),rationale:reason(),impact:pick("impact"),authorId:actorId}});
          if (base) {
            const old=await tx.requirementRevision.findMany({where:{...scoped,documentRevisionId:base.id},include:{inverseRequirementLink_revision:{where:{archived:false}}}});
            for(const r of old) {
              const next=await tx.requirementRevision.create({data:{projectId,requirementId:r.requirementId,documentRevisionId:row.id,title:r.title,statement:r.statement,rationale:r.rationale,expectedContents:r.expectedContents,sourceId:r.sourceId,clause:r.clause,sourceType:r.sourceType,criteria:r.criteria,verification:r.verification}});
              for(const link of r.inverseRequirementLink_revision) await tx.requirementLink.create({data:{projectId,revisionId:next.id,workId:link.workId,milestoneId:link.milestoneId,gateId:link.gateId,actionId:link.actionId,findingId:link.findingId,riskId:link.riskId,evidenceId:link.evidenceId}});
            }
          }
          await audit("Document revision",row.id,null,row,reason()); break;
        }
        case "documentEdit":
        case "requirementImport": {
          allow(editors);
          const prev=await tx.documentRevision.findFirstOrThrow({where:{...scoped,id:id(),status:"draft"},include:{document:true}});
          fresh(prev);
          assert(prev.authorId===actorId || managers.includes(s.role),"Only the author or a manager can edit this draft.");
          if(op==="documentEdit") {
            const row=await tx.documentRevision.update({where:{id:prev.id,version:prev.version},data:{content:pick("content"),impact:pick("impact"),rationale:reason(),version:{increment:1}}});
            await audit("Document revision",row.id,prev,row,reason());break;
          }
          const payload=z.string().max(60000).parse(input.payload), kind=z.enum(["csv","json"]).parse(input.kind);
          let data;
          try {data=parseRequirementImport(payload,kind);} catch(error) {
            if(error instanceof z.ZodError) throw error;
            throw new ChangeError(error instanceof Error?error.message:"Invalid import.");
          }
          const section=await tx.requirementSection.findFirstOrThrow({where:{...scoped,documentId:prev.documentId},orderBy:{code:"asc"}});
          for(const {code,...values} of data) {
            assert(code.startsWith(prev.document.code+"."),"Each requirement code must belong to this document.");
            let req=await tx.requirement.findFirst({where:{projectId,code}});
            assert(!req || !req.archived&&req.documentId===prev.documentId,"Requirement code is unavailable.");
            if(req?.restricted) allow(reviewers);
            if(!req) req=await tx.requirement.create({data:{projectId,code,title:values.title,documentId:prev.documentId,sectionId:section.id,targetDate:s.project.reportingDate,fulfilment:"not_assessed"}});
            const old=await tx.requirementRevision.findFirst({where:{...scoped,requirementId:req.id,documentRevisionId:prev.id}});
            const row=old?await tx.requirementRevision.update({where:{id:old.id,version:old.version},data:{...values,version:{increment:1}}}):await tx.requirementRevision.create({data:{projectId,requirementId:req.id,documentRevisionId:prev.id,...values,clause:"Unmapped",sourceType:"Local draft import"}});
            await audit("Requirement revision",row.id,old,row,reason());
          }
          await tx.documentRevision.update({where:{id:prev.id,version:prev.version},data:{version:{increment:1}}});
          break;
        }
        case "documentWorkflow": {
          const prev=await tx.documentRevision.findFirstOrThrow({where:{...scoped,id:id()}});
          fresh(prev);
          const step=z.enum(["review","reviewed","approved","effective"]).parse(input.step);
          const expected={review:"draft",reviewed:"review",approved:"review",effective:"approved"};
          assert(prev.status===expected[step],"Invalid document transition.");
          if(step==="review") {allow(editors);assert(prev.authorId===actorId || managers.includes(s.role),"Only the author or a manager can submit.");}
          if(step==="reviewed") {allow(reviewers);assert(!prev.reviewerId,"A review has already been recorded.");assert(prev.authorId!==actorId,"The reviewer must be independent of the author.");}
          if(step==="approved") {allow(managers);assert(prev.reviewerId && prev.authorId!==actorId && prev.reviewerId!==actorId,"Approval requires a separate author and reviewer.");}
          if(step==="effective") {
            allow(managers);
            const effectiveDate=dateOnly.parse(input.date);
            assert(effectiveDate<=s.project.reportingDate,"Effective date must be on or before the reporting date.");
            const old=await tx.documentRevision.findMany({where:{...scoped,documentId:prev.documentId,status:"effective"}});
            for(const item of old) {
              const superseded=await tx.documentRevision.update({where:{id:item.id,version:item.version},data:{status:"superseded",version:{increment:1}}});
              await audit("Document revision",item.id,item,superseded,reason());
              const links=await tx.requirementLink.findMany({where:{...scoped,revision:{documentRevisionId:item.id}}});
              await tx.requirementChangeImpact.createMany({data:links.map(link=>({projectId,revisionId:prev.id,linkId:link.id,status:"needs_reassessment"}))});
            }
            const affected=await tx.requirementRevision.findMany({where:{...scoped,documentRevisionId:prev.id},select:{requirementId:true}});
            await tx.requirement.updateMany({where:{...scoped,id:{in:affected.map(r=>r.requirementId)}},data:{fulfilment:"not_assessed",version:{increment:1}}});
          }
          const updated=await tx.documentRevision.update({where:{id:prev.id,version:prev.version},data:{status:step==="reviewed"?"review":step,...(step==="reviewed"?{reviewerId:actorId}:{}),...(step==="approved"?{approverId:actorId}:{}),...(step==="effective"?{effectiveDate:dateOnly.parse(input.date)}:{}),version:{increment:1}}});
          await tx.requirementReview.create({data:{projectId,revisionId:prev.id,actorId,outcome:step,rationale:reason()}});
          await audit("Document revision",prev.id,prev,updated,reason()); break;
        }
        case "requirementDecision": {
          const rev=await tx.requirementRevision.findFirstOrThrow({where:{...scoped,id:id(),documentRevision:{status:"effective"}},include:{requirement:true}});
          fresh(rev.requirement);
          const outcome=z.enum(["not_assessed","gap_identified","planned","in_progress","submitted_for_review","accepted","not_applicable"]).parse(input.outcome);
          const decision=["accepted","not_applicable"].includes(outcome);
          allow(decision?reviewers:[...editors,...reviewers]);
          if(rev.requirement.restricted) allow(reviewers);
          if(outcome==="accepted") assert(await tx.requirementLink.count({where:{...scoped,revisionId:rev.id,evidence:{status:"accepted",archived:false}}}),"Link accepted evidence before accepting fulfilment.");
          await tx.requirementDecision.create({data:{projectId,revisionId:rev.id,actorId,outcome,rationale:reason()}});
          const updated=await tx.requirement.update({where:{id:rev.requirementId,version:rev.requirement.version},data:{fulfilment:outcome,version:{increment:1}}});
          await audit("Requirement",updated.id,rev.requirement,updated,reason()); break;
        }
        case "requirementLink": {
          allow(editors);
          const rev=await tx.requirementRevision.findFirstOrThrow({where:{...scoped,id:id(),documentRevision:{status:{in:["draft","effective"]}}},include:{requirement:true}});
          if(rev.requirement.restricted) allow(reviewers);
          const target=pick("target"), kind=z.enum(["work","evidence","milestone","gate","action","finding","risk"]).parse(input.kind);
          const where={...scoped,id:target};
          const targetRow=await ({
            work:()=>tx.workItem.findFirst({where}),evidence:()=>tx.evidence.findFirst({where}),milestone:()=>tx.milestone.findFirst({where}),gate:()=>tx.gate.findFirst({where}),action:()=>tx.action.findFirst({where}),finding:()=>tx.finding.findFirst({where}),risk:()=>tx.riskOpportunity.findFirst({where}),
          }[kind])();
          assert(targetRow,"Choose an active record in this project.");
          const link=await tx.requirementLink.create({data:{projectId,revisionId:rev.id,[kind+"Id"]:target}});
          await audit("Requirement link",link.id,null,link,reason()); break;
        }
        case "actionCreate": {
          allow([...editors,...coordinators]);
          const due=dateOnly.parse(input.due);
          const links={workId:optional("workId"),findingId:optional("findingId"),riskId:optional("riskId"),assessmentId:optional("assessmentId")};
          const count=await tx.action.count({where:{projectId}});
          const row=await tx.action.create({data:{projectId,code:"ACT-"+String(count+1).padStart(3,"0"),title:pick("title"),description:pick("description"),source:links.findingId?"Finding":links.assessmentId?"Assessment":links.riskId?"Risk":links.workId?"Work item":"Standalone",category:small.parse(input.category),priority:z.enum(["P1","P2","P3","P4"]).parse(input.priority),rationale:reason(),ownerId:actorId,due,originalDue:due,status:"draft",...links}});
          await audit("Action",row.id,null,row,reason()); break;
        }
        case "actionStep": {
          const prev=await tx.action.findFirstOrThrow({where:{...scoped,id:id()}});
          fresh(prev);
          const step=pick("step");
          assert(transitions[prev.status]?.includes(step),"Invalid action transition.");
          if(["triaged","assigned","rejected","deferred","reopened"].includes(step)) allow(coordinators);
          else if (step==="closed" || prev.status==="awaiting_verification") allow(reviewers);
          else { allow([...editors,...coordinators]); assert(prev.ownerId===actorId || prev.assigneeId===actorId || coordinators.includes(s.role),"Only the action owner or assignee can perform this transition."); }
          let assigneeId=prev.assigneeId, verifierId=prev.verifierId;
          if(step==="submitted") {
            const routing=routingSchema.safeParse(s.project.actionRouting).data??defaultRouting;
            const configured=prev.category==="assurance"?routing.assurance:routing.delivery;
            const target=await tx.membership.findFirst({where:{...scoped,...(configured?{teamId:configured}:{}),role:{key:{in:coordinators}}},orderBy:{userId:"asc"}});
            if(target) {
              const n=await tx.notification.create({data:{projectId,userId:target.userId,href:"/actions/"+prev.code,title:prev.code+" needs triage",body:prev.title}});
              await audit("Notification",n.id,null,n,"Routed submitted action to triage");
            }
          }
          if(step==="assigned") {assigneeId=pick("assigneeId");await member(assigneeId);}
          if(step==="awaiting_verification") {
            const evidenceId=pick("evidenceId");
            assert(await tx.evidence.findFirst({where:{...scoped,id:evidenceId,status:{in:["submitted","accepted"]}}}),"Select submitted or accepted evidence from this project.");
            await tx.evidenceLink.create({data:{projectId,actionId:prev.id,evidenceId}});
          }
          if(step==="closed") {
            if(["P1","P2"].includes(prev.priority) || prev.category==="assurance") assert(actorId!==prev.assigneeId && actorId!==prev.ownerId,"Independent verification is required.");
            assert(await tx.evidenceLink.count({where:{...scoped,actionId:prev.id,evidence:{status:"accepted",archived:false}}}),"Accepted completion evidence is required.");
            verifierId=actorId;
          }
          const updated=await tx.action.update({where:{id:prev.id,version:prev.version},data:{status:step,assigneeId,verifierId,version:{increment:1}}});
          await tx.actionTransition.create({data:{projectId,actionId:prev.id,actorId,fromStatus:prev.status,toStatus:step,reason:reason()}});
          await audit("Action",prev.id,prev,updated,reason()); break;
        }
        case "actionExtension":
        case "approveExtension": {
          const prev=await tx.action.findFirstOrThrow({where:{...scoped,id:id()}});
          fresh(prev);
          const approving=op==="approveExtension";
          allow(approving?coordinators:[...editors,...coordinators]);
          if(!approving) assert(prev.ownerId===actorId || prev.assigneeId===actorId || coordinators.includes(s.role),"Only the action owner or assignee can request an extension.");
          if(approving) assert(prev.extensionRequesterId!==actorId,"An extension requires a different approver.");
          const due=approving?prev.proposedDue:dateOnly.parse(input.due);
          assert(due && due>prev.due,"The extension must follow the current due date.");
          const updated=await tx.action.update({where:{id:prev.id,version:prev.version},data:{...(approving?{due,proposedDue:null,extensionRequesterId:null}:{proposedDue:due,extensionReason:reason(),extensionRequesterId:actorId}),version:{increment:1}}});
          await audit("Action",prev.id,prev,updated,reason()); break;
        }
        case "actionComment": {
          allow([...editors,...coordinators,...reviewers]);
          const row=await tx.actionComment.create({data:{projectId,actionId:id(),actorId,body:pick("body")}});
          await audit("Action comment",row.id,null,row,"Added comment"); break;
        }
        case "assessment": {
          allow(managers);
          const statuses=["planned","confirmed","completed","report_received","follow_up"] as const;
          const status=z.enum(statuses).parse(input.status);
          const {start,finish}=dateRange.parse(input);
          const confirmed=input.confirmedStart||input.confirmedFinish?dateRange.parse({start:input.confirmedStart,finish:input.confirmedFinish}):null;
          const values={title:pick("title"),type:small.parse(input.type),status,start,finish,confirmedStart:confirmed?.start??null,confirmedFinish:confirmed?.finish??null,scope:pick("scope"),prerequisites:pick("prerequisites"),agenda:pick("agenda"),checklist:pick("checklist"),evidencePack:pick("evidencePack")};
          if(input.id) {
            const prev=await tx.assessment.findFirstOrThrow({where:{...scoped,id:id()}});fresh(prev);
            const row=await tx.assessment.update({where:{id:prev.id,version:prev.version},data:{...values,version:{increment:1}}});
            await audit("Assessment",row.id,prev,row,reason());
          } else {
            const row=await tx.assessment.create({data:{projectId,code:small.parse(input.code),coordinatorId:actorId,...values}});
            await audit("Assessment",row.id,null,row,reason());
          }
          break;
        }
        case "finding": {
          allow(managers);
          const assessmentId=id();
          assert(await tx.assessment.findFirst({where:{...scoped,id:assessmentId}}),"Assessment unavailable.");
          const row=await tx.finding.create({data:{projectId,assessmentId,code:small.parse(input.code),title:pick("title"),description:pick("description")}});
          await audit("Finding",row.id,null,row,reason());break;
        }
        case "milestone": {
          allow(managers);
          const prev=input.id?await tx.milestone.findFirstOrThrow({where:{...scoped,id:id()}}):null;
          if(prev) fresh(prev);
          const workId=optional("workId");
          if(workId) assert(await tx.workItem.findFirst({where:{...scoped,id:workId}}),"Work item unavailable.");
          const values={title:pick("title"),forecastDate:dateOnly.parse(input.forecastDate),actualDate:input.actualDate?dateOnly.parse(input.actualDate):null,workId,status:z.enum(["planned","at_risk","complete"]).parse(input.status)};
          const row=prev?await tx.milestone.update({where:{id:prev.id,version:prev.version},data:{...values,version:{increment:1}}}):await tx.milestone.create({data:{projectId,code:small.parse(input.code),baselineDate:dateOnly.parse(input.baselineDate),ownerId:actorId,...values}});
          await audit("Milestone",row.id,prev,row,reason());break;
        }
        case "gate": {
          allow(managers);
          const prev=await tx.gate.findFirstOrThrow({where:{...scoped,id:id()}});
          fresh(prev);
          assert(actorId===prev.authorityId,"Only the designated decision authority can decide.");
          const outcome=z.enum(["pending","accepted","conditional","not_accepted"]).parse(input.outcome);
          const conditions=String(input.conditions??"").trim();
          assert(outcome!=="conditional" || conditions,"Record the conditions of acceptance.");
          await tx.gateDecision.create({data:{projectId,gateId:prev.id,actorId,outcome,conditions,decisionDate:dateOnly.parse(input.date),rationale:reason()}});
          const updated=await tx.gate.update({where:{id:prev.id,version:prev.version},data:{outcome,version:{increment:1}}});
          await audit("Gate",prev.id,prev,updated,reason()); break;
        }
        case "risk": {
          allow(editors);
          const rating=z.coerce.number().int().min(1).max(5);
          const values={title:pick("title"),type:z.enum(["threat","opportunity"]).parse(input.type),cause:pick("cause"),event:pick("event"),consequence:pick("consequence"),likelihood:rating.parse(input.likelihood),impact:rating.parse(input.impact),residual:z.coerce.number().int().min(1).max(25).parse(input.residual),proximity:dateOnly.parse(input.proximity),response:pick("response"),reviewDate:dateOnly.parse(input.reviewDate),status:z.enum(["open","monitoring","closed"]).parse(input.status)};
          if(input.id) {
            const prev=await tx.riskOpportunity.findFirstOrThrow({where:{...scoped,id:id()}});fresh(prev);
            const row=await tx.riskOpportunity.update({where:{id:prev.id,version:prev.version},data:{...values,version:{increment:1}}});
            await audit("Risk or opportunity",row.id,prev,row,reason());
          } else {
            const row=await tx.riskOpportunity.create({data:{projectId,ownerId:actorId,code:small.parse(input.code),...values}});
            await audit("Risk or opportunity",row.id,null,row,reason());
          }
          break;
        }
        case "evidence": {
          allow(editors);
          const row=await tx.evidence.create({data:{projectId,code:small.parse(input.code),title:pick("title"),revision:small.parse(input.revision),classification:small.parse(input.classification),submitterId:actorId,criteria:pick("criteria"),status:"submitted",url:input.url?z.url({protocol:/^https?$/}).parse(input.url):null}});
          await audit("Evidence",row.id,null,row,reason()); break;
        }
        case "evidenceReview": {
          allow(reviewers);
          const prev=await tx.evidence.findFirstOrThrow({where:{...scoped,id:id(),status:"submitted"}});
          fresh(prev);
          assert(prev.submitterId!==actorId,"The submitter cannot review their own evidence.");
          const updated=await tx.evidence.update({where:{id:prev.id,version:prev.version},data:{status:z.enum(["accepted","rejected"]).parse(input.outcome),decision:reason(),reviewedAt:new Date(),reviewerId:actorId,version:{increment:1}}});
          await audit("Evidence",prev.id,prev,updated,reason()); break;
        }
        case "raci": {
          allow([...managers,"workstream_lead"]);
          const userId=pick("userId"), workId=id();
          const membership=await tx.membership.findFirst({where:{...scoped,userId}});
          assert(membership,"Choose a project member.");
          const kind=z.enum(["accountable","responsible","consulted","informed"]).parse(input.kind);
          assert(!await tx.raciAssignment.count({where:{...scoped,workId,userId,kind}}),"This assignment already exists.");
          const row=await tx.raciAssignment.create({data:{projectId,workId,userId,roleId:membership.roleId,kind}});
          await audit("RACI assignment",row.id,null,row,reason()); break;
        }
        case "snapshot": {
          allow(managers);
          const date=dateOnly.parse(input.date);
          assert(date===s.project.reportingDate,"Capture snapshots at the current project reporting date.");
          const [work,actions,evidence]=await Promise.all([tx.workItem.findMany({where:scoped}),tx.action.findMany({where:scoped}),tx.evidence.findMany({where:scoped})]);
          assert(!await tx.snapshot.count({where:{...scoped,date}}),"A snapshot already exists for this date.");
          const schedule=progress(work);
          const row=await tx.snapshot.create({data:{projectId,date,metrics:{progress:schedule.value,unknown:schedule.unknown,overdue:overdue(actions,date).length,accepted:evidence.filter(e=>e.status==="accepted").length,evidence:evidence.length}}});
          await audit("Snapshot",row.id,null,row,reason()); break;
        }
        case "template": {
          allow(managers);
          if(!input.id) {
            const row=await tx.roadmapTemplate.create({data:{projectId,code:small.parse(input.code),title:pick("title"),edition:pick("edition"),status:"draft",changeReason:reason()}});
            await audit("Roadmap template",row.id,null,row,reason()); break;
          }
          const prev=await tx.roadmapTemplate.findFirstOrThrow({where:{...scoped,id:id()}});fresh(prev);
          const step=z.enum(["review","approved"]).parse(input.step);
          assert(step==="review"?prev.status==="draft":prev.status==="review"&&prev.reviewerId!==actorId,"Separate reviewers must move the draft through review and approval.");
          const row=await tx.roadmapTemplate.update({where:{id:prev.id,version:prev.version},data:{status:step,...(step==="review"?{reviewerId:actorId}:{approverId:actorId}),version:{increment:1}}});
          await audit("Roadmap template",prev.id,prev,row,reason()); break;
        }
        case "phase":
        case "workstream": {
          allow(managers);
          const values={name:pick("name"),sequence:z.coerce.number().int().min(0).max(999).parse(input.sequence)};
          const code=small.parse(input.code);
          if(op==="phase") {
            const prev=input.id?await tx.phase.findFirstOrThrow({where:{...scoped,id:id()}}):null;
            if(prev) fresh(prev);
            const row=prev?await tx.phase.update({where:{id:prev.id,version:prev.version},data:{...values,version:{increment:1}}}):await tx.phase.create({data:{projectId,code,...values,templateId:optional("templateId")}});
            await audit("Phase",row.id,prev,row,reason());
          } else {
            const prev=input.id?await tx.workstream.findFirstOrThrow({where:{...scoped,id:id()}}):null;
            if(prev) fresh(prev);
            const row=prev?await tx.workstream.update({where:{id:prev.id,version:prev.version},data:{...values,version:{increment:1}}}):await tx.workstream.create({data:{projectId,code,...values}});
            await audit("Workstream",row.id,prev,row,reason());
          }
          break;
        }
        case "sourceMap": {
          allow(editors);
          const prev=await tx.workItem.findFirstOrThrow({where:{...scoped,id:id()}});fresh(prev);
          const sourceId=optional("sourceId");
          if(sourceId) assert(await tx.sourceReference.findFirst({where:{...scoped,id:sourceId}}),"Choose a source in this project.");
          const row=await tx.workItem.update({where:{id:prev.id,version:prev.version},data:{sourceId,version:{increment:1}}});
          await audit("Work item",row.id,prev,row,reason());break;
        }
        case "bulkAssign": {
          allow(coordinators);
          const ids=z.array(idSchema).min(1).max(100).parse(data.getAll("actionIds"));
          const assigneeId=pick("assigneeId");
          await member(assigneeId);
          for(const actionId of new Set(ids)) {
            const prev=await tx.action.findFirstOrThrow({where:{...scoped,id:actionId,status:"triaged"}});
            const row=await tx.action.update({where:{id:prev.id,version:prev.version},data:{status:"assigned",assigneeId,version:{increment:1}}});
            await tx.actionTransition.create({data:{projectId,actionId,actorId,fromStatus:"triaged",toStatus:"assigned",reason:reason()}});
            await audit("Action",actionId,prev,row,reason());
          }
          break;
        }
        case "projectSettings": {
          allow(managers);
          const prev=await tx.project.findFirstOrThrow({where:{id:projectId,archived:false}});fresh(prev);
          const kind=z.enum(["routing","matrix"]).parse(input.kind);
          const config=kind==="routing"?routingSchema.parse(input):matrixSchema.parse(input);
          if(kind==="routing" && "delivery" in config) {
            for(const teamId of new Set([config.delivery,config.assurance,config.escalation].filter(Boolean))) {
              assert(await tx.team.findFirst({where:{...scoped,id:teamId}}),"Choose a team in this project.");
            }
          }
          const updated=await tx.project.update({where:{id:projectId,version:prev.version},data:{...(kind==="routing"?{actionRouting:config}:{riskMatrix:config}),version:{increment:1}}});
          await audit("Project settings",projectId,prev,updated,reason());break;
        }
        case "reminders": {
          allow(coordinators);
          const rows=overdue(await tx.action.findMany({where:scoped}),s.project.reportingDate);
          const routing=routingSchema.safeParse(s.project.actionRouting).data??defaultRouting;
          const escalations=routing.escalation?await tx.membership.findMany({where:{...scoped,teamId:routing.escalation,role:{key:{in:coordinators}}}}):[];
          for(const a of rows) {
            const recipients=new Set([a.assigneeId??a.ownerId,...(daysBetween(a.due,s.project.reportingDate)>=routing.escalateAfter?escalations.map(e=>e.userId):[])]);
            const href="/actions/"+a.code;
            for(const userId of recipients) {
              if(!userId || await tx.notification.count({where:{...scoped,userId,href,read:false}})) continue;
              const notification=await tx.notification.create({data:{projectId,userId,href,title:a.code+" is overdue",body:a.title+" · Due "+a.due}});
              await audit("Notification",notification.id,null,notification,"Created overdue reminder");
            }
          }
          break;
        }
        case "notification": {
          const prev=await tx.notification.findFirstOrThrow({where:{...scoped,id:id(),userId:actorId}});
          const row=await tx.notification.update({where:{id:prev.id},data:{read:true}});
          await audit("Notification",row.id,prev,row,"Marked as read"); break;
        }
        default: throw new ChangeError("Unknown operation.");
      }
    });
    revalidatePath("/","layout");
    return "Saved.";
  } catch(error) {
    if(error instanceof z.ZodError) return error.issues.map(issue=>issue.path.join(" ")+": "+issue.message).join(" · ");
    if(error instanceof Prisma.PrismaClientKnownRequestError) return "The record, link or code is unavailable, already used, or has changed.";
    if(error instanceof ChangeError) return error.message;
    console.error("ORBIT mutation failed",error instanceof Error?error.name:"Unknown error");
    return "The change could not be saved.";
  }
}
