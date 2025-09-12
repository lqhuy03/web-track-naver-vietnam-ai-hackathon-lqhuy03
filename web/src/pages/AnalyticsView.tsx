import { useEffect, useMemo, useState } from "react";
import { apiGet } from "../lib/api";
import type { Task } from "../types";
import { useSearch } from "../context/SearchContext";

export default function AnalyticsView(){
  const { search } = useSearch();
  const [tasks, setTasks] = useState<Task[]>([]);
  useEffect(()=>{ apiGet("/tasks").then(setTasks); },[]);
  const filtered = useMemo(()=>{
    const q = search.toLowerCase();
    return q ? tasks.filter(t=>t.title.toLowerCase().includes(q)) : tasks;
  },[tasks, search]);

  const total = filtered.length;
  const open = filtered.filter(t=>t.status!=="done").length;
  const done = filtered.filter(t=>t.status==="done").length;
  const overdue = filtered.filter(t=>t.due_at && new Date(t.due_at) < new Date() && new Date(t.due_at).toDateString() !== new Date().toDateString()).length;
  const avgEst = Math.round((filtered.reduce((s,t)=> s + (t.estimated_min ?? 0), 0) / Math.max(1, filtered.filter(t=>t.estimated_min).length)));

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {[
        { label: "Total", val: total },
        { label: "Open", val: open },
        { label: "Done", val: done },
        { label: "Overdue", val: overdue },
        { label: "Avg Est (min)", val: isNaN(avgEst)?0:avgEst },
      ].map(c=>(
        <div key={c.label} className="rounded-2xl border bg-white p-4">
          <div className="text-sm text-gray-500">{c.label}</div>
          <div className="text-2xl font-semibold">{c.val}</div>
        </div>
      ))}
    </div>
  );
}
