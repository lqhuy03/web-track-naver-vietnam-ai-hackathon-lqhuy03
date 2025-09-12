import { useEffect, useMemo, useState } from "react";
import { apiGet } from "../lib/api";
import type { Task } from "../types";
import { useSearch } from "../context/SearchContext";

export default function CalendarView(){
  const { search } = useSearch();
  const [tasks, setTasks] = useState<Task[]>([]);
  useEffect(()=>{ apiGet("/tasks").then(setTasks); },[]);
  const week = useMemo(()=>{
    const arr = tasks.filter(t=>t.due_at);
    const q = search.toLowerCase();
    const filtered = q ? arr.filter(t => t.title.toLowerCase().includes(q)) : arr;
    const map = new Map<string, Task[]>();
    filtered.forEach(t=>{
      const d = new Date(t.due_at!);
      const key = d.toDateString();
      const list = map.get(key) ?? [];
      list.push(t);
      map.set(key, list);
    });
    return Array.from(map.entries()).map(([k,v])=>({ day:k, items: v.sort((a,b)=> +new Date(a.due_at!) - +new Date(b.due_at!) ) }));
  },[tasks, search]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {week.map(col=>(
        <div key={col.day} className="rounded-2xl border bg-white p-4">
          <div className="font-medium">{col.day}</div>
          <div className="mt-2 space-y-2">
            {col.items.map(t=>(
              <div key={t.id} className="rounded-xl border px-3 py-2 text-sm">
                <div className="font-medium">{t.title}</div>
                <div className="text-xs text-gray-600">
                  {t.due_at && new Date(t.due_at).toLocaleTimeString()} • {t.priority===1?"high":t.priority===2?"med":"low"}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {week.length===0 && <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-gray-600">No tasks with due date.</div>}
    </div>
  );
}
