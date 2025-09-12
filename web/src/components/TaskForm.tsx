import { useState } from "react";
import { apiPost } from "../lib/api";

export default function TaskForm({ onDone }:{ onDone?: ()=>void }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState<1|2|3>(2);
  const [note, setNote] = useState("");

  async function submit(e:React.FormEvent){
    e.preventDefault();
    if(!title.trim()) return;
    await apiPost("/tasks", {
      title,
      description: note || undefined,
      priority,
      due_at: due ? new Date(due).toISOString() : undefined,
    });
    setTitle(""); setDue(""); setPriority(2); setNote("");
    onDone?.();
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-2">
      <input className="rounded-xl border px-3 py-2 text-sm" placeholder="Title *" value={title} onChange={e=>setTitle(e.target.value)} />
      <input type="datetime-local" className="rounded-xl border px-3 py-2 text-sm" value={due} onChange={e=>setDue(e.target.value)} />
      <select className="rounded-xl border px-3 py-2 text-sm" value={priority} onChange={e=>setPriority(Number(e.target.value) as 1|2|3)}>
        <option value={1}>High</option><option value={2}>Medium</option><option value={3}>Low</option>
      </select>
      <textarea className="rounded-xl border px-3 py-2 text-sm" placeholder="Note (optional)" value={note} onChange={e=>setNote(e.target.value)} />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={()=>onDone?.()} className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50">Cancel</button>
        <button className="rounded-xl bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700">Create</button>
      </div>
    </form>
  );
}
