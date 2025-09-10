import clsx from "clsx";
import { Task } from "../types";
import { fmt, overdue } from "../utils/date";
import { updateTask, deleteTask } from "../db";

type Props = { task: Task; onEdit: (t: Task) => void };

export default function TaskItem({ task, onEdit }: Props) {
  const isOverdue = overdue(task.dueAt);

  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1 h-4 w-4"
          checked={task.status === "done"}
          onChange={async e => {
            await updateTask(task.id!, { status: e.target.checked ? "done" : "open" });
          }}
        />
        <div>
          <div className={clsx("font-medium", task.status==="done" && "line-through text-gray-500")}>
            {task.title}
          </div>
          <div className="mt-1 text-xs text-gray-600">
            {task.dueAt && <span className={clsx(isOverdue && "text-red-600 font-medium")}>Due: {fmt(task.dueAt)}</span>}
            {task.estimatedMin ? <span className="ml-2">~{task.estimatedMin}m</span> : null}
            <span className="ml-2">Priority: {task.priority}</span>
          </div>
          {task.note && <div className="mt-1 text-sm text-gray-700">{task.note}</div>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50" onClick={()=>onEdit(task)}>Edit</button>
        <button className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50" onClick={async()=>{ await deleteTask(task.id!); }}>Delete</button>
      </div>
    </div>
  );
}
