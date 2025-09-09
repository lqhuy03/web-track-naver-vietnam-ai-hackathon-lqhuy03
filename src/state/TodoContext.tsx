import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";

export type Todo = {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;            // ISO
  dueAt?: string | null;        // ISO (from <input type="datetime-local">)
  estimateMin?: number | null;  // minutes
  completedAt?: string | null;  // ISO when done
};

type Stats = { total:number; done:number; rate:number; est:number; actual:number };

type CtxValue = {
  todos: Todo[];
  addTodo: (title: string, dueAt: string | null, estimateMin: number | null) => void;
  toggleTodo: (id:number)=>void;
  deleteTodo: (id:number)=>void;
  editTodo: (id:number, patch: Partial<Todo>)=>void;
  stats: Stats;
};

const KEY = "todos_v1";
const Ctx = createContext<CtxValue | null>(null);

const load = ():Todo[] => { try{ const r=localStorage.getItem(KEY); return r? JSON.parse(r):[]; } catch { return []; } };
const save = (v:Todo[]) => { try{ localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

export function TodoProvider({children}:{children:React.ReactNode}){
  const [todos,setTodos]=useState<Todo[]>(()=>load());
  useEffect(()=>{ save(todos); },[todos]);

  const addTodo = useCallback((title:string, dueAt:string|null, estimateMin:number|null)=>{
    const t=(title||"").trim(); if(!t) return;
    setTodos(prev=>[{
      id: Date.now(), title:t, completed:false,
      createdAt:new Date().toISOString(),
      dueAt: dueAt || null, estimateMin: estimateMin ?? null,
      completedAt: null,
    }, ...prev]);
  },[]);

  const toggleTodo = useCallback((id:number)=>{
    setTodos(prev=>prev.map(it=>it.id!==id? it : ({
      ...it,
      completed: !it.completed,
      completedAt: !it.completed ? new Date().toISOString() : null
    })));
  },[]);

  const deleteTodo = useCallback((id:number)=>setTodos(prev=>prev.filter(it=>it.id!==id)),[]);
  const editTodo   = useCallback((id:number,patch:Partial<Todo>)=>setTodos(prev=>prev.map(it=>it.id===id? {...it,...patch}:it)),[]);

  const stats = useMemo<Stats>(()=> {
    const total=todos.length;
    const done=todos.filter(t=>t.completed).length;
    const rate= total? Math.round(done/total*100):0;
    const est=todos.reduce((s,t)=>s+(t.estimateMin||0),0);
    const actual=todos.reduce((s,t)=>{
      if(t.createdAt && t.completedAt){
        const m=dayjs(t.completedAt).diff(dayjs(t.createdAt),"minute");
        return s+Math.max(m,0);
      } return s;
    },0);
    return { total, done, rate, est, actual };
  },[todos]);

  const value:CtxValue={ todos, addTodo, toggleTodo, deleteTodo, editTodo, stats };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTodos():CtxValue{
  const v=useContext(Ctx); if(!v) throw new Error("useTodos must be used within TodoProvider");
  return v;
}
