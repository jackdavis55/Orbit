"use client";
export default function ErrorPage({reset}:{reset:()=>void}){return <div className="empty"><h1>Workspace unavailable</h1><p>The page could not be loaded.</p><button className="button" onClick={reset}>Try again</button></div>;}
