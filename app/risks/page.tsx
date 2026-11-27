import Link from "next/link";
import { Badge,Heading,Panel } from "@/components/common";
import { Change,Field } from "@/components/forms";
import { Sheet } from "@/components/ui/primitives";
import { db } from "@/lib/db";
import { formatDate,labels } from "@/lib/domain";
import { defaultMatrix,matrixSchema,riskBand } from "@/lib/configuration";
import { context } from "@/lib/page-data";
import { editors } from "@/lib/session";
type RiskFields={title:string;type:string;cause:string;event:string;consequence:string;likelihood:number;impact:number;residual:number;proximity:string;response:string;reviewDate:string;status:string};
function Fields({r}:{r?:RiskFields}){return <><Field name="title" label="Title" value={r?.title}/><Field name="type" label="Type" value={r?.type} options={["threat","opportunity"].map(v=>[v,labels(v)])}/>{(["cause","event","consequence","response"] as const).map(k=><Field key={k} name={k} label={labels(k)} value={r?.[k]} type="textarea"/>)}{(["likelihood","impact","residual"] as const).map(k=><Field key={k} name={k} label={labels(k)+(k==="residual"?" (1–25)":" (1–5)")} value={r?.[k]} type="number"/>)}<Field name="proximity" label="Proximity" value={r?.proximity} type="date"/><Field name="reviewDate" label="Review date" value={r?.reviewDate} type="date"/><Field name="status" label="Status" value={r?.status} options={["open","monitoring","closed"].map(v=>[v,labels(v)])}/></>;}
export default async function Risks() {
  const {s,scoped}=await context();
  const risks=await db.riskOpportunity.findMany({where:scoped,include:{owner:true,work:true,inverseAction_risk:{where:{archived:false}}}});
  risks.sort((a,b)=>b.likelihood*b.impact-a.likelihood*a.impact);
  const matrix=matrixSchema.safeParse(s.project.riskMatrix).data??defaultMatrix;
  const edit=editors.includes(s.role);
  return <><Heading title="Risks and opportunities" description="Programme threats and opportunities for management review.">{edit&&<Sheet title="Add risk or opportunity" trigger={<button className="button primary">Add record</button>}><Change op="risk" button="Create record"><Field name="code" label="Reference"/><Fields/></Change></Sheet>}</Heading>
  <div className="split">{["threat","opportunity"].map(type=><Panel key={type} title={type==="threat"?"Threats":"Opportunities"} subtitle="Likelihood × impact · 5-by-5 demonstration matrix">{risks.filter(r=>r.type===type).map(r=><details key={r.id} id={r.code}><summary>{r.code} · {r.title} <span className="badge neutral">{r.likelihood*r.impact} · {riskBand(r.likelihood*r.impact,matrix)}</span></summary>
    <div className="pad"><Badge value={r.status}/><dl><dt>Owner</dt><dd>{r.owner?.name??"Unassigned"}</dd><dt>Cause</dt><dd>{r.cause}</dd><dt>Event</dt><dd>{r.event}</dd><dt>Consequence</dt><dd>{r.consequence}</dd><dt>Response</dt><dd>{r.response}</dd><dt>Residual rating</dt><dd>{r.residual} · {riskBand(r.residual,matrix)}</dd><dt>Proximity</dt><dd>{formatDate(r.proximity)}</dd><dt>Review date</dt><dd>{formatDate(r.reviewDate)}</dd></dl>{r.work&&<Link className="text-link" href={"/work/"+r.work.code}>Linked work · {r.work.code}</Link>} {!s.readOnly&&<Link className="text-link" href={"/actions?riskId="+r.id}>Raise action</Link>}{r.inverseAction_risk.map(a=><p key={a.id}><Link className="text-link" href={"/actions/"+a.code}>{a.code} · {a.title}</Link></p>)}</div>
    {edit&&<details><summary>Edit record</summary><Change op="risk" id={r.id} version={r.version}><Fields r={r}/></Change></details>}</details>)}</Panel>)}</div></>;
}
