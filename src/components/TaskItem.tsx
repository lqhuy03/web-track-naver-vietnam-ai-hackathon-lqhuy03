import { useState } from "react";
import clsx from "clsx";
import { Task } from "../types";
import { fmt, overdue } from "../utils/date";
import { updateTask, deleteTask } from "../db";
import ConfirmDialog from "./ConfirmDialog";

type Props = { task: Task; onEdit: (t: Task) => void };

export default function TaskItem({ task, onEdit }: Props) {
  const [ask, setAsk] = useState(false);
  const isOverdue = overdue(task.dueAt);

  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm">
      {/* Left: checkbox + content */}
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          aria-label={task.status === "done" ? "Mark as open" : "Mark as done"}
          className="mt-1 h-4 w-4"
          checked={task.status === "done"}
          onChange={async (e) => {
            await updateTask(task.id!, { status: e.target.checked ? "done" : "open" });
          }}
        />

        <div>
          <div className={clsx("font-medium", task.status === "done" && "line-through text-gray-500")}>
            {task.title}
          </div>

          <div className="mt-1 text-xs text-gray-600">
            {task.dueAt && (
              <span className={clsx(isOverdue && "text-red-600 font-medium")}>
                Due: {fmt(task.dueAt)}
              </span>
            )}
            {task.estimatedMin ? <span className="ml-2">~{task.estimatedMin}m</span> : null}
          </div>

          {task.note && <div className="mt-1 text-sm text-gray-800">{task.note}</div>}
        </div>
      </div>

      {/* Right: priority chip + actions */}
      <div className="flex items-center gap-2">
        <span
          className={clsx(
            "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs",
            task.priority === "high" && "bg-red-50 text-red-700",
            task.priority === "med" && "bg-blue-50 text-blue-700",
            task.priority === "low" && "bg-gray-100 text-gray-700"
          )}
          aria-label={`Priority ${task.priority}`}
          title={`Priority: ${task.priority}`}
        >
          ● {task.priority}
        </span>

        <button
          className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50"
          onClick={() => onEdit(task)}
        >
          Edit
        </button>

        <button
          className="rounded-xl border px-2 py-1 text-xs hover:bg-gray-50"
          onClick={() => setAsk(true)}
        >
          Delete
        </button>

        <ConfirmDialog
          open={ask}
          title="Delete this task?"
          desc="This action cannot be undone."
          onOK={async () => {
            await deleteTask(task.id!);
            setAsk(false);
          }}
          onCancel={() => setAsk(false)}
        />
      </div>
    </div>
  );
}
