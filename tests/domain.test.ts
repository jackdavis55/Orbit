import { describe,expect,it } from "vitest";
import { calendarDate,csv,dateRange,overdue,progress,rank,reaches,transitions } from "../lib/domain";
describe("planning and assurance rules",()=>{
  it("rejects reversed and invalid date-only ranges",()=>{
    expect(dateRange.safeParse({start:"2026-11-26",finish:"2026-11-25"}).success).toBe(false);
    expect(dateRange.safeParse({start:"2026-02-30",finish:"2026-03-01"}).success).toBe(false);
  });
  it("finds a dependency path and rejects a cycle-closing edge",()=>{
    const edges=[{from:"a",to:"b"},{from:"b",to:"c"}];
    expect(reaches(edges,"a","c")).toBe(true);
    expect(reaches(edges,"c","a")).toBe(false);
    expect(reaches(edges,"a","a")).toBe(true);
  });
  it("weights recorded leaf progress and counts unknown leaves",()=>{
    expect(progress([{id:"a",parentId:null,weight:1,progress:100},{id:"b",parentId:"a",weight:3,progress:40},{id:"c",parentId:"a",weight:1,progress:80},{id:"d",parentId:"a",weight:1,progress:null}])).toEqual({value:50,unknown:1,total:3});
  });
  it("uses the local calendar date and sorts open overdue actions",()=>{
    expect(calendarDate(new Date("2026-07-11T23:15:00Z"),"Europe/London")).toBe("2026-07-12");
    expect(overdue([{status:"closed",due:"2026-07-01",priority:"P1"},{status:"deferred",due:"2026-07-10",priority:"P1"},{status:"assigned",due:"2026-07-09",priority:"P1"},{status:"draft",due:"2026-07-04",priority:"P2"},{status:"assigned",due:"2026-07-12",priority:"P1"}],"2026-07-12").map(a=>a.due)).toEqual(["2026-07-09","2026-07-10","2026-07-04"]);
    expect(transitions.submitted).not.toContain("assigned");
  });
  it("prioritises exact requirement IDs then titles and multiword content",()=>{
    expect(rank("OR-005.02","OR-005.02","training","brief")).toBe(3);
    expect(rank("training governance","OR-005.01","Training programme governance","")).toBe(2);
    expect(rank("programme oversight","OR-005.01","Training","Clarify oversight of the programme")).toBe(1);
    expect(rank("SRC-01","OR-005.01","Training","Local brief SRC-01")).toBe(1);
    expect(rank("absent","OR-005.01","Training","")).toBe(0);
  });
  it("escapes spreadsheet formulas and CSV data",()=>{
    expect(csv([[" \t=1+1","a,\"b\"","\nhidden"],["plain"]])).toBe('"\' \t=1+1","a,""b""","\'\nhidden"\r\n"plain"');
  });
});

import { parseRequirementImport } from "../lib/requirement-import";
describe("controlled document import",()=>{
  const header="code,title,statement,rationale,expectedContents,criteria,verification";
  it("accepts quoted commas and preserves literal rich-text inputs",()=>{
    const rows=parseRequirementImport(header+'\nOR-005.01,"Governance, oversight",Statement,"<script>literal</script>",Contents,Criteria,Review',"csv");
    expect(rows[0].title).toBe("Governance, oversight");
    expect(rows[0].rationale).toBe("<script>literal</script>");
  });
  it("rejects invalid and duplicate codes",()=>{
    const line="OR-005.01,Title,Statement,Rationale,Contents,Criteria,Review";
    expect(()=>parseRequirementImport(header+"\n"+line+"\n"+line,"csv")).toThrow("unique");
    expect(()=>parseRequirementImport(header+'\nOR-005.01,"unterminated',"csv")).toThrow("Close");
  });
});
