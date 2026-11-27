"use client";
import { useState } from "react";
import { parseRequirementImport } from "@/lib/requirement-import";
import { Change } from "./forms";
export function RequirementImport({id,version,code}:{id:string;version:number;code:string}) {
  const [kind,setKind]=useState<"csv"|"json">("json");
  const [raw,setRaw]=useState("");
  const [checked,setChecked]=useState<string|null>(null);
  const [error,setError]=useState("");
  const preview=checked===raw?parseRequirementImport(raw,kind):null;
  return <div className="pad stack"><label>Import format <select value={kind} onChange={event=>{setChecked(null);setKind(event.target.value==="csv"?"csv":"json");}}><option value="json">JSON</option><option value="csv">CSV</option></select></label>
    <p className="muted">Fields are code, title, statement, rationale, expectedContents, criteria and verification. Codes must belong to {code}.</p>
    <textarea aria-label="Requirement import data" rows={6} value={raw} maxLength={60000} onChange={event=>{setRaw(event.target.value);setChecked(null);}}/>
    <button className="button" type="button" onClick={()=>{try{const rows=parseRequirementImport(raw,kind);if(rows.some(r=>!r.code.startsWith(code+".")))throw new Error("Use codes from "+code+".");setChecked(raw);setError("");}catch(e){setChecked(null);setError(e instanceof Error?e.message:"Invalid import.");}}}>Validate and preview</button>
    {error&&<p role="alert" className="error">{error}</p>}
    {preview&&<><ul>{preview.map(row=><li key={row.code}><strong>{row.code} · {row.title}</strong><p>{row.statement}</p></li>)}</ul><Change op="requirementImport" key={version} id={id} version={version} button="Import into draft"><input type="hidden" name="kind" value={kind}/><input type="hidden" name="payload" value={raw}/></Change></>}
  </div>;
}
