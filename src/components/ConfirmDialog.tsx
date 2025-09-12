export default function ConfirmDialog({open, title, desc, onOK, onCancel}:{open:boolean; title:string; desc?:string; onOK:()=>void; onCancel:()=>void}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onCancel}/>
      <div className="relative w-[24rem] rounded-xl border bg-white p-4 shadow">
        <div className="text-base font-semibold">{title}</div>
        {desc && <div className="mt-1 text-sm text-gray-600">{desc}</div>}
        <div className="mt-3 flex justify-end gap-2">
          <button className="rounded-xl border px-3 py-2 text-sm hover:bg-gray-50" onClick={onCancel}>Cancel</button>
          <button className="rounded-xl bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700" onClick={onOK}>Delete</button>
        </div>
      </div>
    </div>
  );
}