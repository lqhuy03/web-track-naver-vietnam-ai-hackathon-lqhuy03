import type { Task } from "../types";
import { apiDelete, apiPatch } from "../lib/api";

export default function TaskItem({ t, onAfter }:{ t:Task; onAfter:()=>void }) {
  async function toggle(){
    const status = t.status === "done" ? "todo" : "done";
    await apiPatch(`/tasks/${t.id}`, { status });
    onAfter();
  }
  async function remove(){
    if (!confirm("Delete this task?")) return;
    await apiDelete(`/tasks/${t.id}`);
    onAfter();
  }
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 h-4 w-4" checked={t.status === "done"} onChange={toggle} />
        <div>
          <div className={`font-medium ${t.status==="done"?"line-through text-gray-500":""}`}>{t.title}</div>
          <div className="mt-1 text-xs text-gray-600">
            {t.due_at && (<span>Due: {new Date(t.due_at).toLocaleString()}</span>)}
            <span className="ml-2">Priority: {t.priority===1?"high":t.priority===2?"med":"low"}</span>
          </div>
          {t.description && <div className="mt-1 text-sm text-gray-700">{t.description}</div>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50" onClick={toggle}>{t.status==="done"?"Reopen":"Done"}</button>
        <button className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50" onClick={remove}>Delete</button>
      </div>
    </div>
  );
}
