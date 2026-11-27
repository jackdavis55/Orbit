"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Activity, Bell, BookOpenCheck, ChevronDown, ChevronRight, CircleHelp, ClipboardList, Files, Flag, LayoutDashboard, Network, Orbit, Search, Settings, ShieldAlert, Users, CalendarDays } from "lucide-react";
import { Sheet } from "./ui/primitives";
import { Change } from "./forms";

const nav=[
  {name:"Overview",links:[["Dashboard","/dashboard",LayoutDashboard],["Roadmap","/roadmap",Network],["Owner’s requirements","/requirements",BookOpenCheck]]},
  {name:"Delivery & assurance",links:[["Actions","/actions",ClipboardList],["Assessments","/assessments",CalendarDays],["Risks & opportunities","/risks",ShieldAlert],["Evidence","/evidence",Files]]},
  {name:"Management",links:[["Organisation","/organisation",Users],["Reports","/reports",Activity],["Settings","/settings",Settings]]},
] as const;
export function Shell({project,person,role,notifications,children}:{project:string;person:string;role:string;notifications:{id:string;title:string;body:string;href:string;read:boolean}[];children:React.ReactNode}) {
  const pathname=usePathname();
  const search=useRef<HTMLButtonElement>(null);
  useEffect(()=>{const listener=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();search.current?.click();}};window.addEventListener("keydown",listener);return()=>window.removeEventListener("keydown",listener);},[]);
  return <div className="layout"><a href="#main" className="skip">Skip to content</a>
    <aside className="sidebar"><Link className="brand" href="/dashboard"><span className="brand-icon"><Orbit size={24}/></span><span>R2OR<small>READINESS WORKSPACE</small></span></Link>
    <Link className="project" href="/settings"><span className="project-icon"><Flag size={17}/></span><span><strong>{project}</strong><small>Demonstration project</small></span><ChevronDown size={14}/></Link>
    <nav aria-label="Main navigation">{nav.map(group=><div className="nav-group" key={group.name}><p>{group.name}</p>{group.links.map(([label,href,Icon])=>{const active=pathname.startsWith(href) || href==="/roadmap"&&pathname.startsWith("/work");return <Link key={href} href={href} title={label} aria-current={active?"page":undefined} className={active?"active":""}><Icon size={18}/><span>{label}</span></Link>;})}</div>)}</nav>
    <Link className="sidebar-foot" href="/settings"><CircleHelp size={17}/><span>Workspace information</span><ChevronRight size={14}/></Link></aside>
    <div className="workspace"><header className="topbar"><div className="project-name">{project}</div><div className="top-tools">
      <Sheet title="Search owner’s requirements" modal trigger={<button className="search-button" ref={search}><Search size={16}/> <span>Search workspace</span><kbd>⌘ K</kbd></button>}><form action="/requirements" className="change"><input type="hidden" name="jump" value="1"/><label>Search by ID, title or reference<input autoFocus type="search" name="q" placeholder="e.g. OR-005.02"/></label><button className="button primary">Search</button></form></Sheet>
      <Sheet title="Notification inbox" trigger={<button className="icon-button bell" aria-label="Notifications"><Bell size={19}/>{notifications.some(n=>!n.read)&&<i/>}</button>}>
        {notifications.length?notifications.map(n=><article className="notification" key={n.id}><Link className="text-link" href={n.href}>{n.title}</Link><p>{n.body}</p>{!n.read&&<Change op="notification" id={n.id} reason={false} button="Mark as read"/>}</article>):<p className="empty">You have no notifications.</p>}
      </Sheet>
      <Link className="profile" href="/settings" title={person+" · "+role}><span className="avatar">{person.split(" ").map(p=>p[0]).slice(0,2).join("")}</span><span>{person}<small>{role}</small></span></Link>
    </div></header><main id="main" tabIndex={-1}>{children}</main><footer className="footer">Synthetic demonstration data · Planning and assurance workspace</footer></div></div>;
}
