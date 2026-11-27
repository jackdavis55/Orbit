import Link from "next/link";
import { Badge,FiltersBar,Heading,Panel,Empty } from "@/components/common";
import { Change,Field } from "@/components/forms";
import { Sheet } from "@/components/ui/primitives";
import { db } from "@/lib/db";
import { formatDate,inlineUrl,labels } from "@/lib/domain";
import { context,filterParams,type PageProps } from "@/lib/page-data";
import { editors,reviewers } from "@/lib/session";
export default async function Evidence({searchParams}:PageProps) {
  const [{s,scoped},f]=await Promise.all([context(),filterParams(searchParams)]);
  const evidence=(await db.evidence.findMany({where:{...scoped,...(f.status?{status:f.status}:{})},include:{submitter:true,reviewer:true,inverseEvidenceLink_evidence:{where:{archived:false},include:{work:true,action:true}}},orderBy:{code:"asc"}})).filter(e=>!f.q||[e.code,e.title,e.classification].join(" ").toLowerCase().includes(f.q.toLowerCase()));
  return <><Heading title="Evidence register" description="Evidence metadata, review decisions and links to controlled records.">{editors.includes(s.role)&&<Sheet title="Submit evidence metadata" trigger={<button className="button primary">Submit evidence</button>}><Change op="evidence" button="Submit for review"><Field name="code" label="Reference"/><Field name="title" label="Title"/><Field name="revision" label="Revision"/><Field name="classification" label="Classification"/><Field name="url" label="Repository link" type="url" optional/><Field name="criteria" label="Acceptance criteria" type="textarea"/></Change></Sheet>}</Heading>
  <FiltersBar action="/evidence" filters={f} choices={[{name:"status",label:"All review statuses",options:["draft","submitted","accepted","rejected"].map(v=>[v,labels(v)])}]}/>
  <Panel title="Evidence metadata" subtitle={evidence.length+" records"}>{evidence.length?evidence.map(e=><details id={e.code} key={e.id}><summary>{e.code} · {e.title} <Badge value={e.status}/></summary><div className="pad"><dl><dt>Revision</dt><dd>{e.revision}</dd><dt>Classification</dt><dd>{e.classification}</dd><dt>Submitter</dt><dd>{e.submitter.name}</dd><dt>Reviewer</dt><dd>{e.reviewer?.name??"Unassigned"}</dd><dt>Criteria</dt><dd>{e.criteria}</dd><dt>Decision</dt><dd>{e.decision??"Pending review"}</dd><dt>Reviewed</dt><dd>{formatDate(e.reviewedAt?.toISOString())}</dd></dl>{inlineUrl(e.url)&&<a className="text-link" href={e.url!}>Open controlled repository</a>}{e.inverseEvidenceLink_evidence.map(l=><p key={l.id}>{l.work&&<Link className="text-link" href={"/work/"+l.work.code}>{l.work.code} · {l.work.title}</Link>}{l.action&&<Link className="text-link" href={"/actions/"+l.action.code}>{l.action.code} · {l.action.title}</Link>}</p>)}</div>
  {e.status==="submitted"&&reviewers.includes(s.role)&&<Change op="evidenceReview" id={e.id} version={e.version} button="Record evidence decision"><Field name="outcome" label="Review decision" options={[["accepted","Accepted"],["rejected","Rejected"]]}/></Change>}</details>):<Empty/>}</Panel></>;
}
