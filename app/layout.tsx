import type { Metadata } from "next";
import { hostedDemoEnabled } from "@/lib/hosted-demo";
import { session } from "@/lib/session";
import { db } from "@/lib/db";
import { labels } from "@/lib/domain";
import { Shell } from "@/components/shell";
import "./globals.css";
export const metadata:Metadata={title:{default:"R2OR · Readiness workspace",template:"%s · R2OR"},applicationName:"R2OR",...(hostedDemoEnabled()?{robots:{index:false,follow:false}}:{}),description:"Operational readiness planning and assurance demonstration"};
export const dynamic="force-dynamic";
export default async function RootLayout({children}:{children:React.ReactNode}) {
  const s=await session();
  const notifications=s?await db.notification.findMany({where:{projectId:s.project.id,userId:s.user.id,archived:false},orderBy:{createdAt:"desc"},take:20}):[];
  return <html lang="en-GB"><body>{s?<Shell project={s.project.name} person={s.readOnly?"Guest":s.user.name} role={s.readOnly?"Demo viewer":labels(s.role)} notifications={notifications}>{children}</Shell>:<main className="locked"><h1>R2OR</h1><p>An authorised workspace session is required.</p>{process.env.NODE_ENV==="production"&&<p className="muted">This build has no hosted sign-in configured. The demonstration workspace is available in local development.</p>}</main>}</body></html>;
}
