import { useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { getAllTasks } from "../db";

export default function AnalyticsView() {
  const tasks = useLiveQuery(() => getAllTasks(), [], [])!;

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter(t => t.status==="done").length;
    const open = total - done;
    const avgEst = Math.round((tasks.reduce((s,t)=> s + (t.estimatedMin ?? 0), 0) / (total || 1)) || 0);
    const late = tasks.filter(t => t.status==="open" && t.dueAt && +new Date(t.dueAt) < +new Date()).length;
    const remainingMin = tasks.filter(t => t.status==="open").reduce((s,t)=> s + (t.estimatedMin ?? 0), 0);
    return { total, done, open, avgEst, late, remainingMin };
  }, [tasks]);

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-3">
      {[
        {label:"Total", val: stats.total},
        {label:"Open", val: stats.open},
        {label:"Done", val: stats.done},
        {label:"Avg Est (min)", val: stats.avgEst},
        {label:"Overdue", val: stats.late},
      ].map((c,i)=>(
        <div key={i} className="rounded-2xl border bg-white p-4 shadow-sm">
          <div className="text-xs text-gray-600">{c.label}</div>
          <div className="mt-1 text-2xl font-semibold">{c.val}</div>
        </div>
      ))}
      <div className="md:col-span-3 xl:col-span-5 rounded-2xl border bg-white p-4">
        <div className="text-sm font-medium">Remaining effort (min)</div>
        <div className="mt-1 text-3xl font-semibold">{stats.remainingMin}</div>
      </div>
    </section>
  );
}
