import { z } from "zod";
export const dateOnly = z.iso.date();
export const dateRange = z.object({start: dateOnly, finish: dateOnly}).refine(d => d.start <= d.finish, "Finish must follow start");
export const labels = (value: string) => value.replaceAll("_", " ").replace(/^./, c => c.toUpperCase());
export const formatDate = (value?: string | null) => value ? new Intl.DateTimeFormat("en-GB", {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(value)) : "—";
export const calendarDate = (date: Date, timeZone: string) => new Intl.DateTimeFormat("sv-SE",{timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
export const daysBetween = (start: string, finish: string) => (Date.parse(finish) - Date.parse(start)) / 86400000;
export const inlineUrl = (value?: string | null) => value && /^https?:\/\//i.test(value) ? value : undefined;
export const isOpen = (status: string) => !["closed","rejected"].includes(status);
export const overdue = <T extends {status:string;due:string;priority:string}>(items:T[], date:string) =>
  items.filter(a => isOpen(a.status) && a.due < date).sort((a,b) => a.priority.localeCompare(b.priority) || a.due.localeCompare(b.due));
export function reaches(edges: {from:string;to:string}[], from:string, to:string) {
  const pending = [from];
  const visited = new Set<string>();
  while (pending.length) {
    const current = pending.pop()!;
    if (current === to) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const edge of edges) if (edge.from === current) pending.push(edge.to);
  }
  return false;
}
export function progress(items: {id:string; parentId:string|null; weight:number|null; progress:number|null}[]) {
  const parents = new Set(items.map(item => item.parentId));
  const leaves = items.filter(item => !parents.has(item.id));
  const known = leaves.filter(item => item.progress !== null && item.weight !== null && item.weight > 0);
  const weight = known.reduce((sum,item) => sum + item.weight!, 0);
  return {value:weight ? Math.round(known.reduce((sum,item) => sum + item.progress! * item.weight!,0) / weight) : null, unknown:leaves.length - known.length, total:leaves.length};
}
export const transitions: Record<string,string[]> = {
  draft:["submitted"], submitted:["triaged","rejected"], triaged:["assigned","deferred","rejected"],
  assigned:["in_progress","deferred"], in_progress:["awaiting_verification","deferred"],
  awaiting_verification:["closed","in_progress"], closed:["reopened"], rejected:["reopened"],
  deferred:["reopened"], reopened:["triaged"],
};
export function csv(rows: (string|number|null|undefined)[][]) {
  return rows.map(row => row.map(value => {
    const s = String(value ?? "");
    const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(s) ? "'" + s : s;
    return '"' + safe.replaceAll('"','""') + '"';
  }).join(",")).join("\r\n");
}
export function rank(query:string, code:string, title:string, body:string) {
  const normalise = (s:string) => s.normalize("NFKC").toLowerCase();
  const q = normalise(query.trim());
  if (!q) return 1;
  if (normalise(code) === q) return 3;
  const tokens = q.split(/\s+/);
  if (tokens.every(token => normalise(title).includes(token))) return 2;
  return tokens.every(token => normalise([code,title,body].join(" ")).includes(token)) ? 1 : 0;
}
