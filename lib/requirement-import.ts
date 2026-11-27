import { z } from "zod";
const value=z.string().trim().min(1).max(2000);
const schema=z.object({
  code:z.string().regex(/^OR-\d{3}\.\d{2,4}$/),title:value,statement:value,rationale:value,
  expectedContents:value,criteria:value,verification:value,
}).strict();
const columns=["code","title","statement","rationale","expectedContents","criteria","verification"];

export function parseRequirementImport(raw:string, kind:"csv"|"json") {
  if(raw.length>60000) throw new Error("Import is limited to 60,000 characters.");
  let rows:unknown;
  if(kind==="json") {
    try {rows=JSON.parse(raw);} catch {throw new Error("Enter a valid JSON array.");}
  } else {
    const parsed:string[][]=[];
    let row:string[]=[],field="",quoted=false,closed=false;
    const endField=()=>{row.push(field);field="";closed=false;};
    const endRow=()=>{endField();if(row.some(Boolean))parsed.push(row);row=[];};
    for(let i=0;i<raw.length;i++) {
      const c=raw[i];
      if(quoted) {
        if(c==='"'&&raw[i+1]==='"'){field+='"';i++;}
        else if(c==='"'){quoted=false;closed=true;}
        else field+=c;
      } else if(c===",") endField();
      else if(c==="\n"||c==="\r"){if(c==="\r"&&raw[i+1]==="\n")i++;endRow();}
      else if(c==='"'&&!field&&!closed) quoted=true;
      else if(closed||c==='"') throw new Error("Check the CSV quoting.");
      else field+=c;
    }
    if(quoted) throw new Error("Close the quoted CSV field.");
    endRow();
    const header=parsed.shift()?.map(s=>s.trim());
    if(header?.join(",")!==columns.join(",")) throw new Error("CSV columns must be "+columns.join(", ")+".");
    rows=parsed.map(r=>{if(r.length!==columns.length) throw new Error("Each CSV row must have seven fields.");return Object.fromEntries(columns.map((key,i)=>[key,r[i]]));});
  }
  const result=z.array(schema).min(1).max(50).parse(rows);
  if(new Set(result.map(r=>r.code)).size!==result.length) throw new Error("Codes must be unique within the import.");
  return result;
}
