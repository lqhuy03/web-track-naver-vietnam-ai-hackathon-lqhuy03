import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import type { Todo } from "../state/TodoContext";

type Props = {
  todo: Todo;
  onToggle: (id:number)=>void;
  onDelete: (id:number)=>void;
  onEdit: (id:number,newTitle:string)=>void;
};

const daysLeft = (dueAt?: string | null) =>
  dueAt ? dayjs(dueAt).startOf("day").diff(dayjs().startOf("day"), "day") : null;

function DueBadge({ dueAt }: { dueAt?: string | null }){
  const d = daysLeft(dueAt);
  if(d===null) return <span className="badge neutral">No due</span>;
  if(d<0) return <span className="badge danger">Overdue</span>;
  if(d<=1) return <span className="badge warn">Due soon</span>;
  return <span className="badge ok">In {d}d</span>;
}

export default function TodoItem({ todo, onToggle, onDelete, onEdit }: Props){
  const [edit,setEdit]=useState(false);
  const [val,setVal]=useState(todo.title);
  const ref=useRef<HTMLInputElement>(null);

  useEffect(()=>{ if(edit) ref.current?.focus(); },[edit]);
  useEffect(()=>{ setVal(todo.title); },[todo.title]);

  const save=()=>{
    const t=val.trim(); if(!t){ setEdit(false); return; }
    if(t!==todo.title) onEdit(todo.id,t);
    setEdit(false);
  };

  return (
    <li className={`todo-item ${todo.completed?"completed":""} ${edit?"editing":""}`}>
      {!edit ? (
        <>
          <input aria-label={`toggle ${todo.title}`} type="checkbox" checked={todo.completed} onChange={()=>onToggle(todo.id)}/>
          <span onDoubleClick={()=>setEdit(true)} title="Double-click to edit">{todo.title}</span>
          <DueBadge dueAt={todo.dueAt}/>
          <button className="ghost" onClick={()=>setEdit(true)} type="button">Edit</button>
          <button className="danger" onClick={()=>onDelete(todo.id)} type="button">Delete</button>
        </>
      ) : (
        <>
          <input ref={ref} className="edit-input" value={val} onChange={e=>setVal(e.target.value)}
                 onKeyDown={e=>{ if(e.key==="Enter") save(); if(e.key==="Escape") setEdit(false); }}/>
          <button className="primary" onClick={save} type="button">Save</button>
          <button className="ghost" onClick={()=>setEdit(false)} type="button">Cancel</button>
        </>
      )}
    </li>
  );
}
