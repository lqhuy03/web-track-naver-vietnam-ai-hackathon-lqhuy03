import { useEffect, useRef, useState } from "react";

type Props = { onAdd: (title: string, dueAt: string | null, estimateMin: number | null) => void };
const MAX = 100;

export default function TodoInput({ onAdd }: Props){
  const [title,setTitle]=useState("");
  const [dueAt,setDueAt]=useState("");
  const [estimateMin,setEstimateMin]=useState("");
  const [err,setErr]=useState("");
  const ref=useRef<HTMLInputElement>(null);

  useEffect(()=>{ref.current?.focus();},[]);

  const add=()=>{
    const t=title.trim();
    if(!t) return setErr("Title required");
    if(t.length>MAX) return setErr(`Max ${MAX} chars`);
    onAdd(t, dueAt || null, estimateMin ? Number(estimateMin) : null);
    setTitle(""); setDueAt(""); setEstimateMin(""); setErr("");
    ref.current?.focus();
  };
  const key=(e:React.KeyboardEvent<HTMLInputElement>)=>{ if(e.key==="Enter") add(); };

  return (
    <div className="todo-input v2">
      <input ref={ref} value={title} placeholder="Task title..."
             onChange={e=>{setTitle(e.target.value); if(err) setErr("");}} onKeyDown={key}/>
      <input type="datetime-local" value={dueAt} onChange={e=>setDueAt(e.target.value)} title="Due date/time"/>
      <input type="number" min={0} placeholder="Est (min)" value={estimateMin} onChange={e=>setEstimateMin(e.target.value)} />
      <button type="button" onClick={add}>Add</button>
      {err && <div className="error">{err}</div>}
    </div>
  );
}
