import Link from "next/link";
export default function NotFound(){return <div className="empty"><h1>Record unavailable</h1><p>The record may be archived or outside your workspace.</p><Link className="text-link" href="/dashboard">Return to dashboard</Link></div>;}
