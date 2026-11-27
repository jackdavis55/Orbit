"use client";
import { LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid } from "recharts";
export function HistoryChart({points}:{points:{date:string;progress:number|null;overdue:number|null}[]}) {
  return <div className="pad" style={{height:240}} role="img" aria-label="Schedule progress trend from recorded reporting snapshots"><ResponsiveContainer width="100%" height="100%"><LineChart data={points}><CartesianGrid stroke="#dbe4e8" vertical={false}/><XAxis dataKey="date"/><YAxis domain={[0,100]} unit="%"/><Tooltip/><Line dataKey="progress" name="Schedule progress (%)" stroke="#08796e" strokeWidth={2} isAnimationActive={false}/></LineChart></ResponsiveContainer></div>;
}
