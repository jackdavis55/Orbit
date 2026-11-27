import { addPlanningMonths,startUpMilestoneCode } from "../lib/start-up";
import "dotenv/config";
import { db } from "../lib/db";
import { documents, phases, streams } from "./catalogue";
import { dateOnly } from "../lib/domain";

const reportingDate = dateOnly.parse(process.env.ORBIT_DEMO_DATE ?? "2026-11-27");
const date = (offset: number) => new Date(Date.parse(reportingDate) + offset * 86400000).toISOString().slice(0,10);
const number = (value:number) => String(value).padStart(2,"0");
const projectId = "merehaven";
const scoped = {projectId};
const people = [
  ["manager","Eleanor Shaw","readiness_manager"],["lead","Marcus Reed","workstream_lead"],
  ["coordinator","Priya Bennett","action_coordinator"],["verifier","Amelia Clarke","independent_verifier"],
  ["contributor","Daniel Foster","contributor"],["viewer","Sophie Ellis","viewer"],["admin","Owen Hughes","administrator"],
];

async function seed() {
  if (await db.project.findUnique({where:{id:projectId}})) return;
  await db.$transaction(async tx => {
    await tx.project.create({data:{id:projectId,code:"MHP",name:"ENW Xenergy",timezone:"Europe/London",reportingDate}});
    const units = await Promise.all([1,2].map(i => tx.unit.create({data:{...scoped,code:"U"+i,name:"Unit "+i}})));
    const teams = await Promise.all(["Readiness delivery","Independent assurance","Programme controls"].map((name,i) => tx.team.create({data:{...scoped,code:"TM-"+i,name}})));
    for (const [persona,name,key] of people) {
      await tx.user.create({data:{id:persona,persona,name,email:persona+"@merehaven.example"}});
      const role = await tx.role.create({data:{key,title:key.replaceAll("_"," ")}});
      await tx.membership.create({data:{...scoped,userId:persona,roleId:role.id,teamId:teams[persona === "verifier" ? 1 : 0].id}});
    }
    const template = await tx.roadmapTemplate.create({data:{...scoped,code:"RT-01",title:"ENW Xenergy illustrative framework",edition:"Local demonstration 1.0",status:"approved",changeReason:"Initial synthetic framework",reviewerId:"verifier",approverId:"manager"}});
    const source = await tx.sourceReference.create({data:{...scoped,code:"SRC-01",title:"ENW Xenergy Owner’s Planning Brief",edition:"Illustrative 1.0",section:"Management governance",applicability:"Units 1 and 2",interpretation:"Local demonstration reference for ownership and assurance planning."}});
    const phaseRows = await Promise.all(phases.map((name,i) => tx.phase.create({data:{...scoped,code:"PH-"+number(i+1),name,sequence:i,templateId:template.id}})));
    const streamRows = await Promise.all(streams.map((name,i) => tx.workstream.create({data:{...scoped,code:"WS-"+number(i+1),name,sequence:i}})));
    const baseline = await tx.baseline.create({data:{...scoped,code:"BL-01",title:"Programme baseline 1",status:"approved",reason:"Initial demonstration baseline",approverId:"manager",approvedAt:new Date(reportingDate)}});
    const workIds:string[] = [];
    for (const [i,stream] of streamRows.entries()) {
      let parentId:string|null = null;
      for (let j=0;j<7;j++) {
        const kind = ["programme","work_package","activity","deliverable","activity","deliverable","deliverable"][j];
        const title = [stream.name+" programme","Governance and delivery package","Establish programme ownership","Controlled governance brief","Review interface commitments","Interface commitments register","Assurance review pack"][j];
        const start = date(-125+i*13+j*5), finish = date(35+i*13+j*6);
        const work: {id:string} = await tx.workItem.create({data:{...scoped,code:`${number(i+1)}.${number(j+1)}`,title,kind,sequence:j,description:`Coordinate ${title.toLowerCase()} for the fictional ENW Xenergy project.`,criteria:"Named accountable owner and recorded management review against local criteria.",streamId:stream.id,unitId:units[i%2].id,phaseId:phaseRows[i%6].id,parentId,ownerId:i===8 ? null : "lead",sourceId:source.id,baselineStart:start,baselineFinish:finish,forecastStart:start,forecastFinish:date(35+i*13+j*6+(i%3)*12),weight:1+j%3,progress:j<2 || (i+j)%7===0 ? null : Math.min(100,18+((i*19+j*13)%87)),status:i===3?"blocked":i===6?"at_risk":i>7?"planned":"on_track",blockers:i===3?"Awaiting confirmation of document ownership.":""}});
        if (j<2) parentId=work.id;
        workIds.push(work.id);
        await tx.baselineItem.create({data:{...scoped,baselineId:baseline.id,workId:work.id,start,finish}});
      }
    }
    for(let i=0;i<9;i++) await tx.dependency.create({data:{...scoped,predecessorId:workIds[i*7+3],successorId:workIds[(i+1)*7+3]}});
    for(let i=0;i<12;i++) await tx.milestone.create({data:{...scoped,code:"MS-"+number(i+1),title:streams[i%10]+" management review",workId:workIds[(i%10)*7],baselineDate:date(-35+i*17),forecastDate:date(-35+i*17+(i%3)*10),actualDate:i===0?date(-35):null,ownerId:"lead",status:i===0?"complete":i%3===0?"at_risk":"planned"}});
    await tx.milestone.create({data:{...scoped,code:startUpMilestoneCode,title:"Estimated start-up (planning milestone)",baselineDate:addPlanningMonths(reportingDate,59),forecastDate:addPlanningMonths(reportingDate,51),ownerId:"manager",status:"planned"}});
    for (const [i,[title,expectedContents]] of documents.entries()) {
      const code = "OR-"+String(i+1).padStart(3,"0");
      const doc = await tx.requirementDocument.create({data:{...scoped,code,title,purpose:`Define the local management expectations for ${title.toLowerCase()}.`,scope:"Fictional ENW Xenergy programme, Units 1 and 2.",explanation:"Establish ownership and provide traceable evidence for internal assurance.",expectedContents}});
      const section = await tx.requirementSection.create({data:{...scoped,documentId:doc.id,code:"01",title:"Programme governance",content:expectedContents}});
      const revisions = [];
      if(i===0) revisions.push(await tx.documentRevision.create({data:{...scoped,documentId:doc.id,number:1,status:"superseded",content:"Initial illustrative planning outline.",rationale:"Initial outline",impact:"Initial issue",authorId:"contributor",reviewerId:"verifier",approverId:"manager",effectiveDate:date(-80)}}));
      const current = await tx.documentRevision.create({data:{...scoped,documentId:doc.id,number:i===0?2:1,status:"effective",content:`## Purpose\n\n${doc.purpose}\n\n## Expected contents\n\n${expectedContents}.`,rationale:"Establish controlled management expectations.",impact:"Review local programme ownership.",authorId:"contributor",reviewerId:"verifier",approverId:"manager",effectiveDate:date(-30),reviewDate:date(150)}});
      revisions.push(current);
      if(i===0) revisions.push(await tx.documentRevision.create({data:{...scoped,documentId:doc.id,number:3,status:"draft",content:"## Proposed update\n\nClarify the reporting cadence.",rationale:"Clarify reporting cadence",impact:"Review programme reporting responsibilities.",authorId:"contributor"}}));
      for(let j=0;j<3;j++) {
        const itemTitle = [`Establish the ${title.toLowerCase()} governance brief`,`Assign accountability for ${title.toLowerCase()}`,`Maintain ${title.toLowerCase()} assurance records`][j];
        const req = await tx.requirement.create({data:{...scoped,code:code+"."+number(j+1),title:itemTitle,documentId:doc.id,sectionId:section.id,ownerId:i%6===5?null:"lead",teamId:teams[0].id,streamId:streamRows[i%10].id,targetDate:date(-16+i*5+j*12),fulfilment:["accepted","in_progress","planned","not_assessed","gap_identified","submitted_for_review"][(i+j)%6],restricted:i===14 && j===2}});
        await tx.requirementApplicability.create({data:{...scoped,requirementId:req.id,unitId:units[i%2].id,phaseId:phaseRows[i%6].id}});
        await tx.requirementTag.create({data:{...scoped,requirementId:req.id,label:j===2?"assurance":"governance"}});
        for(const revision of revisions) {
          const r = await tx.requirementRevision.create({data:{...scoped,requirementId:req.id,documentRevisionId:revision.id,title:itemTitle,statement:`The programme owner shall ${itemTitle.charAt(0).toLowerCase()+itemTitle.slice(1)}.`,rationale:["Clarify accountability and demonstrate consistent programme oversight.","Give delivery teams a clear route for decisions and escalation.","Provide reviewers with a traceable record of management decisions."][j],expectedContents,sourceId:source.id,clause:`MG-${i+1}.${j+1}`,sourceType:"Illustrative local brief",criteria:"Authorised reviewer accepts the deliverable against approved local management criteria.",verification:"Independent documentary review"}});
          if(j!==2 && revision.id===current.id) await tx.requirementLink.create({data:{...scoped,revisionId:r.id,workId:workIds[(i%10)*7+j+2]}});
          if(req.fulfilment==="accepted" && revision.id===current.id) await tx.requirementDecision.create({data:{...scoped,revisionId:r.id,actorId:"verifier",outcome:"accepted",rationale:"Synthetic documentary review recorded for demonstration."}});
        }
      }
    }
    const visitTitles = ["Programme governance review","External support visit","Independent evidence review","Commissioning interface peer review","Regulatory interface preparation","Readiness demonstration review"];
    const visits = [];
    for(const [i,title] of visitTitles.entries()) visits.push(await tx.assessment.create({data:{...scoped,code:"AS-"+number(i+1),title,type:["internal_readiness_review","wano_support_visit","independent_assurance","peer_review","regulator_engagement","internal_readiness_review"][i],status:i===0?"report_received":i===1?"confirmed":"planned",start:date(-32+i*37),finish:date(-30+i*37),coordinatorId:"manager",scope:"Review management arrangements and evidence ownership.",prerequisites:"Confirm reviewers and distribute the agenda.",agenda:"Opening discussion, evidence review and findings.",checklist:"Scope drafted\nCoordinator assigned\nEvidence pack under review",evidencePack:"Controlled document index and current revision references."}}));
    const finding = await tx.finding.create({data:{...scoped,code:"F-01",title:"Confirm evidence ownership",assessmentId:visits[0].id,description:"Document the responsibility for collecting interface review records."}});
    for(let i=0;i<3;i++) {
      const gate = await tx.gate.create({data:{...scoped,code:"G-"+number(i+1),title:["Governance evidence review","Interface commitments review","Transition planning review"][i],assessmentId:visits[i].id,authorityId:"manager",outcome:i===0?"pending":"not_assessed"}});
      await tx.gateCriterion.create({data:{...scoped,gateId:gate.id,title:"Accountable owner and controlled evidence index identified."}});
    }
    const actionTitles = ["Confirm ownership of handover evidence","Resolve overdue staffing plan review","Reconcile training governance revisions","Complete interface commitments register","Assign records reviewers","Review supplier assurance schedule","Update programme review agenda","Confirm assessment evidence pack"];
    for(let i=0;i<25;i++) await tx.action.create({data:{...scoped,code:"ACT-"+String(i+1).padStart(3,"0"),title:actionTitles[i%8]+(i>7?` · wave ${Math.floor(i/8)+1}`:""),description:"Record the accountable team’s disposition and submit supporting evidence for review.",source:i%3===0?"Assessment":"Programme review",category:i%4===0?"assurance":"delivery",priority:"P"+(i%4+1),rationale:"Priority assigned for the fictional programme reporting cycle.",ownerId:"coordinator",assigneeId:i<2?null:"contributor",due:date(-32+i*4),originalDue:date(-32+i*4),status:["submitted","triaged","assigned","in_progress","awaiting_verification","closed","deferred","draft"][i%8],workId:workIds[i],findingId:i%3===0?finding.id:null}});
    const riskTitles = ["Late confirmation of accountable roles","Evidence review capacity","Unresolved interface commitments","Document revision handover","Supplier review availability","Shared assurance calendar","Reusable training governance templates","Combined management reviews"];
    for(const [i,title] of riskTitles.entries()) await tx.riskOpportunity.create({data:{...scoped,code:"RO-"+number(i+1),title,type:i<5?"threat":"opportunity",cause:"Shared resources across delivery teams",event:title,consequence:"Change to programme review sequencing",ownerId:"lead",likelihood:5-i%4,impact:5-i%3,residual:5-i%3,proximity:date(10+i*13),response:"Agree ownership and confirm disposition at the next programme review.",reviewDate:date(7+i*7),status:"open",workId:workIds[i*7]}});
    const evidenceIds:string[]=[];
    for(let i=0;i<20;i++) {
      const evidence = await tx.evidence.create({data:{...scoped,code:"EV-"+number(i+1),title:streams[i%10]+(i<10?" governance brief":" review record"),revision:"1.0",classification:"Synthetic metadata",submitterId:"contributor",reviewerId:i<13?"verifier":null,criteria:"Controlled reference, scope and owner recorded.",status:i<13?"accepted":i<17?"submitted":"draft",decision:i<13?"Accepted against illustrative local criteria.":null,reviewedAt:i<13?new Date(reportingDate):null}});
      evidenceIds.push(evidence.id);
      await tx.evidenceLink.create({data:{...scoped,evidenceId:evidence.id,workId:workIds[i*3]}});
    }
    const acceptedRequirements=await tx.requirementRevision.findMany({where:{...scoped,requirement:{fulfilment:"accepted"},documentRevision:{status:"effective"}}});
    for(const [index,requirement] of acceptedRequirements.entries()) await tx.requirementLink.create({data:{...scoped,revisionId:requirement.id,evidenceId:evidenceIds[index%13]}});
    const verifier = await tx.role.findUniqueOrThrow({where:{key:"independent_verifier"}});
    const lead = await tx.role.findUniqueOrThrow({where:{key:"workstream_lead"}});
    for(let i=0;i<9;i++) {
      await tx.raciAssignment.create({data:{...scoped,workId:workIds[i*7],roleId:lead.id,userId:"lead",kind:"accountable"}});
      await tx.raciAssignment.create({data:{...scoped,workId:workIds[i*7],roleId:verifier.id,userId:"verifier",kind:"consulted"}});
    }
    await tx.notification.create({data:{...scoped,userId:"manager",title:"External support visit approaching",body:"Review the agenda and evidence pack.",href:"/assessments"}});
  },{timeout:60000});
  console.log("Seeded the fictional ENW Xenergy.");
}
seed().catch(error => { console.error(error); process.exitCode=1; }).finally(() => db.$disconnect());
