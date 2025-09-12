import { useEffect, useMemo, useState } from "react";
import { apiGet } from "../lib/api";
import type { Task } from "../types";
import TaskItem from "../components/TaskItem";
import { useSearch } from "../context/SearchContext";

export default function ListView() {
  const { search } = useSearch();
  const [filter, setFilter] = useState<"all"|"today"|"overdue">("all");
  const [tasks, setTasks] = useState<Task[]>([]);

  async function load(){ setTasks(await apiGet("/tasks")); }
  useEffect(()=>{ load(); },[]);

  const list = useMemo(()=>{
    const now = new Date();
    let arr = tasks;
    if (filter === "today") {
      arr = arr.filter(t => t.due_at && new Date(t.due_at).toDateString() === now.toDateString());
    } else if (filter === "overdue") {
      arr = arr.filter(t => t.due_at && new Date(t.due_at) < now && new Date(t.due_at).toDateString() !== now.toDateString());
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(t => t.title.toLowerCase().includes(q));
    }
    return arr.sort((a,b)=>{
      if (a.status !== b.status) return a.status === "done" ? 1 : -1;
      const da = a.due_at ? +new Date(a.due_at) : Infinity;
      const db = b.due_at ? +new Date(b.due_at) : Infinity;
      return da - db;
    });
  },[tasks, filter, search]);

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <select className="rounded-xl border px-3 py-2 text-sm" value={filter} onChange={e=>setFilter(e.target.value as any)}>
          <option value="all">All</option>
          <option value="today">Today</option>
          <option value="overdue">Overdue</option>
        </select>
        <button className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50" onClick={load}>Refresh</button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {list.map(t => <TaskItem key={t.id} t={t} onAfter={load} />)}
        {list.length===0 && <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-gray-600">No items</div>}
      </div>
    </section>
  );
}
