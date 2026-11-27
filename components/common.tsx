import Link from "next/link";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { labels } from "@/lib/domain";
import { DataTable } from "./ui/table";
import type { Filters } from "@/lib/read";

export function url(path:string,filters:Filters) {
  const params=new URLSearchParams(Object.entries(filters).filter((entry):entry is [string,string]=>Boolean(entry[1])));
  return params.size?path+"?"+params:path;
}
export function Badge({value}:{value:string}) {
  const tone=["accepted","closed","effective","approved","on_track","complete","saved"].includes(value)?"green":
    ["blocked","rejected","not_accepted","P1","threat","overdue"].includes(value)?"red":
    ["at_risk","P2","pending","conditional","submitted","awaiting_verification","needs_reassessment"].includes(value)?"amber":"neutral";
  return <span className={"badge "+tone}><i/>{labels(value)}</span>;
}
export function Heading({title,description,children,parent}:{title:string;description?:string;children?:ReactNode;parent?:[string,string]}) {
  return <><div className="crumb">Workspace <ChevronRight size={13}/>{parent&&<><Link href={parent[1]}>{parent[0]}</Link><ChevronRight size={13}/></>}<span>{title}</span></div>
    <div className="page-heading"><div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{children&&<div className="heading-tools">{children}</div>}</div></>;
}
export function Panel({title,subtitle,href,children,className=""}:{title:string;subtitle?:string;href?:string;children:ReactNode;className?:string}) {
  return <section className={"panel "+className}><header className="panel-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{href&&<Link href={href} className="text-link">View all <ArrowUpRight size={15}/></Link>}</header>{children}</section>;
}
export function Empty({children="No records match these filters."}:{children?:ReactNode}) {return <p className="empty">{children}</p>;}
export function Table({headers,rows}:{headers:string[];rows:ReactNode[][]}) {
  return rows.length?<DataTable headers={headers} rows={rows}/>:<Empty/>;
}
export function FiltersBar({action,filters,choices,query=true}:{action:string;filters:Filters;choices?:{name:string;label:string;options:[string,string][]}[];query?:boolean}) {
  return <form className="filters" action={action}>{query&&<input type="search" aria-label="Search records" name="q" placeholder="Search records…" defaultValue={filters.q}/>}
    {choices?.map(c=><select key={c.name} name={c.name} aria-label={c.label} defaultValue={filters[c.name]??""}><option value="">{c.label}</option>{c.options.map(([v,label])=><option key={v} value={v}>{label}</option>)}</select>)}
    {action==="/dashboard"&&<input type="date" name="date" aria-label="Reporting date" defaultValue={filters.date}/>}
    <button className="button">Apply filters</button><Link href={action} className="text-link">Clear</Link></form>;
}
