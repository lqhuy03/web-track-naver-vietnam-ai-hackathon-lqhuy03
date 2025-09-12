import { useEffect, useState } from "react";

export type ToastMsg = { id: number; title: string; desc?: string; };
export function useToast() {
  const [list, setList] = useState<ToastMsg[]>([]);
  function push(msg: Omit<ToastMsg, "id">) {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, ...msg }]);
  }
  function remove(id: number) { setList((l) => l.filter(t => t.id !== id)); }
  return { list, push, remove };
}

export default function ToastContainer({ items, onClose }:{items:ToastMsg[], onClose:(id:number)=>void}) {
  useEffect(() => {
    const timers = items.map(t => setTimeout(()=> onClose(t.id), 2500));
    return () => { timers.forEach(clearTimeout); };
  }, [items, onClose]);
  return (
    <div className="fixed bottom-4 right-4 z-[60] space-y-2">
      {items.map(t=>(
        <div key={t.id} className="rounded-xl border bg-white p-3 shadow">
          <div className="text-sm font-medium">{t.title}</div>
          {t.desc && <div className="text-xs text-gray-600">{t.desc}</div>}
        </div>
      ))}
    </div>
  );
}
