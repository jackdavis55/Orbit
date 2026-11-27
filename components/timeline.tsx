"use client";
import Link from "next/link";
import { useMemo,useRef,useState } from "react";
import { ChevronDown, ChevronRight, Maximize, Minus, Plus, Printer } from "lucide-react";
import { addDays, format } from "date-fns";
import { daysBetween,formatDate } from "@/lib/domain";
import { Badge,Table } from "./common";
import { Sheet } from "./ui/primitives";
type Item={id:string;code:string;title:string;parentId:string|null;streamId:string;stream:{name:string};owner:{name:string}|null;forecastStart:string;forecastFinish:string;baselineStart:string;baselineFinish:string;actualStart:string|null;actualFinish:string|null;progress:number|null;status:string;blockers:string};
type Marker={id:string;title:string;start:string;finish:string;kind:"milestone"|"assessment"};
const rowHeight=38;
export function Timeline({items,markers=[],edges=[],today,compact=false}:{items:Item[];markers?:Marker[];edges?:{predecessorId:string;successorId:string}[];today:string;compact?:boolean}) {
  const groups=useMemo(()=>Array.from(new Map(items.map(i=>[i.streamId,i.stream.name]))),[items]);
  const [expanded,setExpanded]=useState(new Set<string>());
  const [scale,setScale]=useState(30);
  const [zoom,setZoom]=useState(1);
  const [table,setTable]=useState(false);
  const view=useRef<HTMLDivElement>(null);
  const toggle=(id:string)=>setExpanded(previous=>{const next=new Set(previous);if(next.has(id)) next.delete(id);else next.add(id);return next;});
  const start=[today,...items.map(i=>i.baselineStart),...items.map(i=>i.forecastStart),...markers.map(i=>i.start)].sort()[0];
  const finish=[today,...items.map(i=>i.baselineFinish),...items.map(i=>i.forecastFinish),...markers.map(i=>i.finish)].sort().at(-1)!;
  const dayCount=Math.max(1,daysBetween(start,finish)+1);
  const ticks=Math.ceil(dayCount/scale);
  const minWidth=Math.max(290,ticks*94*zoom);
  const maxDays=ticks*scale;
  const pos=(date:string)=>100*daysBetween(start,date)/maxDays;
  const rows:{id:string;name:string;depth:number;item?:Item;expand:boolean;marker?:Marker}[]=[];
  for(const [group,name] of groups) {
    rows.push({id:group,name,depth:0,expand:!compact,item:items.find(item=>item.streamId===group && !item.parentId)});
    if(compact||!expanded.has(group)) continue;
    const walk=(parentId:string|null,depth:number)=>{
      for(const item of items.filter(i=>i.streamId===group && (i.parentId===parentId || parentId===null && !items.some(p=>p.id===i.parentId)))) {
        const expand=items.some(i=>i.parentId===item.id);
        rows.push({id:item.id,name:item.title,item,expand,depth});
        if(expand&&expanded.has(item.id)) walk(item.id,depth+1);
      }
    };
    walk(null,1);
  }
  if(!compact) for(const marker of markers) rows.push({id:marker.id,name:marker.title,depth:0,expand:false,marker});
  const visible=compact?rows.slice(0,6):rows;
  const activeEdges=edges.flatMap(edge=>{
    const from=visible.findIndex(r=>r.id===edge.predecessorId),to=visible.findIndex(r=>r.id===edge.successorId);
    return from<0||to<0?[]:[{from,to}];
  });
  return <div ref={view} className="timeline">
    {!compact&&<div className="timeline-tools no-print"><button className="button" onClick={()=>setTable(!table)}>{table?"Timeline view":"Table view"}</button>
      <button className="button" onClick={()=>setExpanded(expanded.size?new Set():new Set([...groups.map(([id])=>id),...items.map(i=>i.id)]))}>{expanded.size?"Collapse all":"Expand all"}</button>
      <select aria-label="Timeline scale" value={scale} onChange={e=>setScale(Number(e.target.value))}><option value={30}>Month</option><option value={91}>Quarter</option><option value={365}>Year</option></select>
      <button className="icon-button" aria-label="Zoom out" onClick={()=>setZoom(Math.max(.55,zoom-.25))}><Minus size={16}/></button><button className="icon-button" aria-label="Zoom in" onClick={()=>setZoom(Math.min(3,zoom+.25))}><Plus size={16}/></button>
      <button className="button" onClick={()=>setZoom(.35)}>Fit to window</button><button className="icon-button" aria-label="Full screen" onClick={()=>{if(document.fullscreenElement)void document.exitFullscreen();else void view.current?.requestFullscreen().catch(()=>{});}}><Maximize size={16}/></button>
      <button className="icon-button" aria-label="Print timeline" onClick={()=>window.print()}><Printer size={16}/></button>
    </div>}
    {table?<Table headers={["Work item","Baseline start","Baseline finish","Forecast start","Forecast finish","Status"]} rows={items.map(i=>[<Link className="text-link" key={i.id} href={"/work/"+i.code}>{i.code} · {i.title}</Link>,formatDate(i.baselineStart),formatDate(i.baselineFinish),formatDate(i.forecastStart),formatDate(i.forecastFinish),<Badge key="badge" value={i.status}/>])}/>:<div className="timeline-scroll">
      <div className="timeline-grid" style={{gridTemplateColumns:`var(--timeline-label) minmax(${compact?250:minWidth}px,1fr)`}}>
        <div className="timeline-axis timeline-label">Workstream / activity</div>
        <div className="timeline-axis ticks" style={{gridTemplateColumns:`repeat(${ticks},1fr)`}}>{Array.from({length:ticks},(_,i)=><span key={i}>{format(addDays(new Date(start+"T12:00:00Z"),i*scale),scale===365?"yyyy":"MMM yy")}</span>)}</div>
        {visible.map((r,index)=><div className="timeline-row" key={r.id}>
          <div className="timeline-label" style={{paddingLeft:8+r.depth*13}}>{r.expand?<button className="toggle-row" onClick={()=>toggle(r.id)} aria-expanded={expanded.has(r.id)} aria-label={(expanded.has(r.id)?"Collapse ":"Expand ")+r.name}>{expanded.has(r.id)?<ChevronDown size={14}/>:<ChevronRight size={14}/>}</button>:<span className="toggle-spacer"/>}{r.item&&r.depth>0?<Link href={"/work/"+r.item.code}>{r.item.code} {r.name}</Link>:r.name}</div>
          <div className="timeline-track" style={{backgroundSize:`${100/ticks}% 100%`}}>
            <span className="today-line" style={{left:pos(today)+"%"}} aria-label="Reporting date"/>
            {r.item&&<><span className="baseline-bar" style={{left:pos(r.item.baselineStart)+"%",width:Math.max(.5,pos(r.item.baselineFinish)-pos(r.item.baselineStart))+"%"}}/>
              <Sheet title={r.item.title} trigger={<button className={"forecast-bar "+r.item.status} style={{left:pos(r.item.forecastStart)+"%",width:Math.max(1,pos(r.item.forecastFinish)-pos(r.item.forecastStart))+"%"}} aria-label={"Open "+r.item.code+" "+r.item.title}/>}>
                <div className="pad stack"><Badge value={r.item.status}/><dl><dt>Owner</dt><dd>{r.item.owner?.name??"Unassigned"}</dd><dt>Baseline</dt><dd>{formatDate(r.item.baselineStart)} – {formatDate(r.item.baselineFinish)}</dd><dt>Forecast</dt><dd>{formatDate(r.item.forecastStart)} – {formatDate(r.item.forecastFinish)}</dd><dt>Actual</dt><dd>{formatDate(r.item.actualStart)} – {formatDate(r.item.actualFinish)}</dd><dt>Progress</dt><dd>{r.item.progress===null?"Unknown":r.item.progress+"%"}</dd><dt>Blockers</dt><dd>{r.item.blockers||"None recorded"}</dd></dl><Link className="button primary" href={"/work/"+r.item.code}>Open work record</Link></div>
              </Sheet></>}
            {r.marker&&<Link href={r.marker.kind==="assessment"?"/assessments":"/roadmap#milestones"} aria-label={r.name} className={"marker "+r.marker.kind} style={{left:pos(r.marker.start)+"%",width:r.marker.kind==="assessment"?Math.max(1,pos(r.marker.finish)-pos(r.marker.start))+"%":undefined}}/>}
            {index===0&&activeEdges.length>0&&<svg className="dependency-overlay" aria-hidden="true" viewBox={`0 0 1000 ${rowHeight*visible.length}`} preserveAspectRatio="none" style={{height:rowHeight*visible.length}}>{activeEdges.map(({from,to})=>{const a=pos(visible[from].item!.forecastFinish)*10,b=pos(visible[to].item!.forecastStart)*10,y1=from*rowHeight+15,y2=to*rowHeight+15;return <path key={from+"-"+to} d={`M ${a} ${y1} H ${a+9} V ${y2} H ${b}`} fill="none" stroke="#42637d" strokeDasharray="3 2" vectorEffect="non-scaling-stroke"/>;})}</svg>}
          </div>
        </div>)}
      </div>
    </div>}
    <div className="timeline-legend"><span><i/> Forecast</span><span><i className="legend-baseline"/> Baseline</span><span><i className="legend-risk"/> At risk</span><span><i className="legend-today"/> Reporting date</span></div>
  </div>;
}
